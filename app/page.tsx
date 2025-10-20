'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import ApiConfigManager from '../lib/api-config'

interface ProductInfo {
  prd_id: number
  code: string
  name: string
  price: number
}

interface PurchaseItem {
  prd_id: number
  code: string
  name: string
  price: number
  quantity: number
}

type PaymentMethod = 'cash' | 'qr' | null

export default function Home() {
  const [productCode, setProductCode] = useState('')
  const [productInfo, setProductInfo] = useState<ProductInfo | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [purchaseList, setPurchaseList] = useState<PurchaseItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null)
  const [cashAmount, setCashAmount] = useState('')
  const [change, setChange] = useState(0)

  // 商品コード検索
  const searchProduct = async () => {
    if (!productCode.trim()) {
      setErrorMessage('商品コードを入力してください')
      return
    }

    setIsLoading(true)
    setErrorMessage('')
    setProductInfo(null)

    try {
      const apiConfig = ApiConfigManager.getInstance().getConfig()
      const response = await axios.post(apiConfig.getFullUrl(apiConfig.endpoints.productsSearch), {
        code: productCode.trim()
      })

      if (response.data.product_info) {
        setProductInfo(response.data.product_info)
        setErrorMessage('')
      } else {
        setErrorMessage(response.data.message || '商品が見つかりませんでした')
      }
    } catch (error) {
      console.error('商品検索エラー:', error)
      if (error.response) {
        // サーバーからのエラーレスポンス
        setErrorMessage(`サーバーエラー: ${error.response.status} - ${error.response.data?.detail || '不明なエラー'}`)
      } else if (error.request) {
        // リクエストが送信されなかった
        setErrorMessage('サーバーに接続できません。バックエンドが起動しているか確認してください。')
      } else {
        // その他のエラー
        setErrorMessage('商品検索中にエラーが発生しました')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // 購入リストに追加
  const addToPurchaseList = () => {
    if (!productInfo) {
      setErrorMessage('商品情報がありません')
      return
    }

    // 既存の商品があるかチェック
    const existingItemIndex = purchaseList.findIndex(item => item.prd_id === productInfo.prd_id)
    
    if (existingItemIndex >= 0) {
      // 既存の商品の個数を増やす
      setPurchaseList(prev => prev.map((item, index) => 
        index === existingItemIndex 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      // 新しい商品を追加
      const newItem: PurchaseItem = {
        prd_id: productInfo.prd_id,
        code: productInfo.code,
        name: productInfo.name,
        price: productInfo.price,
        quantity: 1
      }
      setPurchaseList(prev => [...prev, newItem])
    }
    
    // 入力フィールドをクリア
    setProductCode('')
    setProductInfo(null)
    setErrorMessage('')
  }

  // 個数を増やす
  const increaseQuantity = (index: number) => {
    setPurchaseList(prev => prev.map((item, i) => 
      i === index 
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ))
  }

  // 個数を減らす
  const decreaseQuantity = (index: number) => {
    setPurchaseList(prev => prev.map((item, i) => 
      i === index 
        ? { ...item, quantity: Math.max(1, item.quantity - 1) }
        : item
    ))
  }

  // 商品を削除
  const removeItem = (index: number) => {
    setPurchaseList(prev => prev.filter((_, i) => i !== index))
  }

  // 会計モーダルを開く
  const openPaymentModal = () => {
    if (purchaseList.length === 0) {
      setErrorMessage('購入する商品がありません')
      return
    }
    setShowPaymentModal(true)
    setPaymentMethod(null)
    setCashAmount('')
    setChange(0)
  }

  // 現金決済の処理
  const handleCashPayment = () => {
    const cash = parseInt(cashAmount)
    if (isNaN(cash) || cash < totalAmount) {
      setErrorMessage('現金が不足しています')
      return
    }
    setChange(cash - totalAmount)
    setPaymentMethod('cash')
  }

  // QRコード決済の処理
  const handleQRPayment = () => {
    setPaymentMethod('qr')
    // QRコード決済のシミュレーション
    setTimeout(() => {
      processPayment()
    }, 2000)
  }

  // 決済処理
  const processPayment = async () => {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const apiConfig = ApiConfigManager.getInstance().getConfig()
      const response = await axios.post(apiConfig.getFullUrl(apiConfig.endpoints.purchase), {
        emp_cd: '9999999999',
        store_cd: '30',
        pos_no: '90',
        items: purchaseList
      })

      if (response.data.success) {
        // 決済完了の表示
        const paymentText = paymentMethod === 'cash' 
          ? `現金決済完了！\n合計金額: ${totalAmount}円\nお預かり: ${cashAmount}円\nお釣り: ${change}円`
          : `QRコード読み取り機能で決済完了！\n合計金額: ${totalAmount}円`
        
        alert(paymentText)
        
        // 画面をクリア
        setProductCode('')
        setProductInfo(null)
        setPurchaseList([])
        setErrorMessage('')
        setShowPaymentModal(false)
        setPaymentMethod(null)
        setCashAmount('')
        setChange(0)
      } else {
        setErrorMessage('購入処理中にエラーが発生しました')
      }
    } catch (error) {
      console.error('購入エラー:', error)
      setErrorMessage('購入処理中にエラーが発生しました')
    } finally {
      setIsLoading(false)
    }
  }

  // 現金決済の確定
  const confirmCashPayment = () => {
    if (paymentMethod === 'cash' && change >= 0) {
      processPayment()
    }
  }

  // 合計金額計算
  const totalAmount = purchaseList.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Mobile POS App</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左側: 商品入力・表示エリア */}
          <div className="space-y-6">
            {/* 商品コード入力エリア */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">商品コード入力</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    商品コード
                  </label>
                  <input
                    type="text"
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value)}
                    placeholder="例: 12345678901"
                    className="input-field"
                    onKeyPress={(e) => e.key === 'Enter' && searchProduct()}
                  />
                </div>
                <button
                  onClick={searchProduct}
                  disabled={isLoading}
                  className="btn-primary w-full"
                >
                  {isLoading ? '検索中...' : '商品コード読み込み'}
                </button>
              </div>
            </div>

            {/* 商品情報表示エリア */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">商品情報</h2>
              <div className="product-info">
                {productInfo ? (
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600">商品名:</span>
                      <p className="text-lg font-medium text-black">{productInfo.name}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">商品コード:</span>
                      <p className="text-black">{productInfo.code}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">単価:</span>
                      <p className="text-xl font-bold text-black">{productInfo.price}円</p>
                    </div>
                    <button
                      onClick={addToPurchaseList}
                      className="btn-success w-full mt-4"
                    >
                      追加
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    商品コードを入力して検索してください
                  </p>
                )}
              </div>
            </div>

            {/* エラーメッセージ */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm">{errorMessage}</p>
              </div>
            )}
          </div>

          {/* 右側: 購入リストエリア */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">購入リスト</h2>
              <div className="purchase-list">
                {purchaseList.length > 0 ? (
                  <div>
                    {purchaseList.map((item, index) => (
                      <div key={index} className="purchase-item">
                        <div className="flex-1">
                          <p className="font-medium text-black">{item.name}</p>
                          <p className="text-sm text-gray-600">{item.price}円 × {item.quantity}個</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {/* 個数調整ボタン */}
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => decreaseQuantity(index)}
                              className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-lg font-bold"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-medium text-black">{item.quantity}</span>
                            <button
                              onClick={() => increaseQuantity(index)}
                              className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-lg font-bold"
                            >
                              +
                            </button>
                          </div>
                          {/* 小計 */}
                          <div className="text-right min-w-[80px]">
                            <p className="font-bold text-black">{item.price * item.quantity}円</p>
                          </div>
                          {/* 削除ボタン */}
                          <button
                            onClick={() => removeItem(index)}
                            className="w-8 h-8 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center text-sm"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-black">合計金額:</span>
                        <span className="text-2xl font-bold text-black">{totalAmount}円</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    購入する商品を追加してください
                  </div>
                )}
              </div>
              
              {purchaseList.length > 0 && (
                <button
                  onClick={openPaymentModal}
                  disabled={isLoading}
                  className="btn-primary w-full mt-4 text-lg py-3"
                >
                  会計
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 会計モーダル */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">会計</h2>
              
              {/* 合計金額表示 */}
              <div className="text-center mb-6">
                <p className="text-lg text-gray-600">合計金額</p>
                <p className="text-4xl font-bold text-black">{totalAmount}円</p>
              </div>

              {/* 決済方法選択 */}
              {!paymentMethod && (
                <div className="space-y-4">
                  <button
                    onClick={handleQRPayment}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-4 px-6 rounded-lg text-lg"
                  >
                    QRコード読み取り機能
                  </button>
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 px-6 rounded-lg text-lg"
                  >
                    現金決済
                  </button>
                </div>
              )}

              {/* 現金決済の入力 */}
              {paymentMethod === 'cash' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      お預かり金額
                    </label>
                    <input
                      type="number"
                      value={cashAmount}
                      onChange={(e) => setCashAmount(e.target.value)}
                      placeholder="金額を入力"
                      className="input-field text-lg"
                    />
                  </div>
                  
                  {change > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-lg font-medium text-black">お釣り: {change}円</p>
                    </div>
                  )}
                  
                  <div className="flex space-x-4">
                    <button
                      onClick={handleCashPayment}
                      disabled={!cashAmount || parseInt(cashAmount) < totalAmount}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg"
                    >
                      計算
                    </button>
                    <button
                      onClick={confirmCashPayment}
                      disabled={change < 0}
                      className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg"
                    >
                      確定
                    </button>
                  </div>
                </div>
              )}

              {/* QRコード決済の処理中 */}
              {paymentMethod === 'qr' && (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                  <p className="text-lg text-gray-600">QRコード読み取り機能で処理中...</p>
                </div>
              )}

              {/* キャンセルボタン */}
              <button
                onClick={() => setShowPaymentModal(false)}
                className="w-full mt-4 bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg"
              >
                キャンセル
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
