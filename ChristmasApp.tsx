import React, { useState } from 'react';
import { Users, Gift, Coins, Dice6, ArrowLeftRight, Crown } from 'lucide-react';

export default function WhiteElephantGame() {
  // 遊戲狀態
  const [gameState, setGameState] = useState('setup'); // setup, playing, bidding, exchanging, finished
  const [participants, setParticipants] = useState([]);
  const [inputName, setInputName] = useState('');
  const [initialTokens, setInitialTokens] = useState(10);
  const [totalGifts, setTotalGifts] = useState(12);
  const [turnOrder, setTurnOrder] = useState([]);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [tokens, setTokens] = useState({});
  const [gifts, setGifts] = useState([]);
  const [diceResult, setDiceResult] = useState(null);
  const [selectedGift, setSelectedGift] = useState(null);
  const [bids, setBids] = useState({});
  const [highestBid, setHighestBid] = useState({ player: null, amount: 0 });
  const [gameLog, setGameLog] = useState([]);
  const [exchangeTarget, setExchangeTarget] = useState(null);

  // 骰子指令
  const diceCommands = [
    { id: 1, text: '自由選擇禮物' },
    { id: 2, text: '隨機指定一個禮物' },
    { id: 3, text: '與他人交換禮物' },
    { id: 4, text: '拍賣模式 (競標)' },
    { id: 5, text: '只能選 A 組' },
    { id: 6, text: '只能選 B 組' }
  ];

  // 新增參與者
  const addParticipant = () => {
    if (inputName.trim() && !participants.includes(inputName.trim())) {
      setParticipants([...participants, inputName.trim()]);
      setInputName('');
    }
  };

  // 移除參與者
  const removeParticipant = (name) => {
    setParticipants(participants.filter(p => p !== name));
  };

  // 開始遊戲
  const startGame = () => {
    if (participants.length < 2) {
      alert('至少需要 2 位參與者！');
      return;
    }

    // 隨機打亂順序
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    setTurnOrder(shuffled);

    // 初始化代幣
    const initialTokenState = {};
    shuffled.forEach(p => {
      initialTokenState[p] = initialTokens;
    });
    setTokens(initialTokenState);

    // 初始化禮物
    const giftList = [];
    const groupACount = Math.floor(totalGifts / 3);
    const groupBCount = totalGifts - groupACount;

    for (let i = 1; i <= groupACount; i++) {
      giftList.push({ id: `A${i}`, group: 'A', owner: null });
    }
    for (let i = 1; i <= groupBCount; i++) {
      giftList.push({ id: `B${i}`, group: 'B', owner: null });
    }
    setGifts(giftList);

    setCurrentTurn(0);
    setGameState('playing');
    addLog(`🎮 遊戲開始！順序：${shuffled.join(' → ')}`);
  };

  // 新增遊戲日誌
  const addLog = (message) => {
    setGameLog(prev => [...prev, { time: new Date().toLocaleTimeString(), message }]);
  };

  // 擲骰子
  const rollDice = () => {
    const result = Math.floor(Math.random() * 6) + 1;
    setDiceResult(result);
    const currentPlayer = turnOrder[currentTurn];
    addLog(`🎲 ${currentPlayer} 擲出 ${result}: ${diceCommands[result - 1].text}`);

    // 根據骰子結果決定下一步
    if (result === 2) {
      // 隨機指定禮物
      const availableGifts = gifts.filter(g => !g.owner);
      if (availableGifts.length > 0) {
        const randomGift = availableGifts[Math.floor(Math.random() * availableGifts.length)];
        assignGift(randomGift.id);
      }
    } else if (result === 3) {
      // 交換模式
      const playersWithGifts = turnOrder.filter(p => 
        gifts.some(g => g.owner === p)
      );
      if (playersWithGifts.length === 0) {
        addLog(`⚠️ 沒有人有禮物可以交換，自動選擇禮物`);
        setDiceResult(1);
      } else {
        setGameState('exchanging');
      }
    } else if (result === 4) {
      // 拍賣模式
      setGameState('bidding');
      setBids({});
      setHighestBid({ player: null, amount: 0 });
    }
  };

  // 分配禮物
  const assignGift = (giftId) => {
    const currentPlayer = turnOrder[currentTurn];
    setGifts(gifts.map(g => 
      g.id === giftId ? { ...g, owner: currentPlayer } : g
    ));
    addLog(`🎁 ${currentPlayer} 獲得了禮物 ${giftId}`);
    nextTurn();
  };

  // 選擇禮物
  const selectGift = (giftId) => {
    if (diceResult === 5) {
      const gift = gifts.find(g => g.id === giftId);
      if (gift.group !== 'A') {
        alert('只能選擇 A 組禮物！');
        return;
      }
    } else if (diceResult === 6) {
      const gift = gifts.find(g => g.id === giftId);
      if (gift.group !== 'B') {
        alert('只能選擇 B 組禮物！');
        return;
      }
    }
    assignGift(giftId);
  };

  // 拍賣出價
  const placeBid = (player, amount) => {
    if (amount > tokens[player]) {
      alert('代幣不足！');
      return;
    }
    if (amount <= highestBid.amount) {
      alert('出價必須高於目前最高價！');
      return;
    }
    setBids({ ...bids, [player]: amount });
    setHighestBid({ player, amount });
    addLog(`💰 ${player} 出價 ${amount} 枚代幣`);
  };

  // 確認拍賣
  const confirmBid = () => {
    if (!highestBid.player) {
      alert('沒有人出價！');
      return;
    }

    const availableGifts = gifts.filter(g => !g.owner);
    if (availableGifts.length === 0) {
      alert('沒有可用的禮物！');
      return;
    }

    // 讓得標者選擇禮物
    const giftId = availableGifts[0].id;
    setGifts(gifts.map(g => 
      g.id === giftId ? { ...g, owner: highestBid.player } : g
    ));
    setTokens({
      ...tokens,
      [highestBid.player]: tokens[highestBid.player] - highestBid.amount
    });
    addLog(`🏆 ${highestBid.player} 以 ${highestBid.amount} 枚代幣得標禮物 ${giftId}`);
    setGameState('playing');
    setDiceResult(null);
    nextTurn();
  };

  // 自肥 (送給我)
  const takeSelfishly = () => {
    const currentPlayer = turnOrder[currentTurn];
    const availableGifts = gifts.filter(g => !g.owner);
    
    if (availableGifts.length === 0) {
      alert('沒有可用的禮物！');
      return;
    }

    const giftId = availableGifts[0].id;
    setGifts(gifts.map(g => 
      g.id === giftId ? { ...g, owner: currentPlayer } : g
    ));
    setTokens({
      ...tokens,
      [currentPlayer]: 0
    });
    addLog(`😈 ${currentPlayer} 自肥拿走禮物 ${giftId}，失去所有代幣！`);
    setGameState('playing');
    setDiceResult(null);
    nextTurn();
  };

  // 交換禮物
  const exchangeGift = (targetPlayer) => {
    const currentPlayer = turnOrder[currentTurn];
    const currentGift = gifts.find(g => g.owner === currentPlayer);
    const targetGift = gifts.find(g => g.owner === targetPlayer);

    if (!targetGift) {
      alert('對方沒有禮物！');
      return;
    }

    setGifts(gifts.map(g => {
      if (g.id === currentGift?.id) return { ...g, owner: targetPlayer };
      if (g.id === targetGift.id) return { ...g, owner: currentPlayer };
      return g;
    }));

    addLog(`🔄 ${currentPlayer} 與 ${targetPlayer} 交換了禮物`);
    setGameState('playing');
    setDiceResult(null);
    nextTurn();
  };

  // 下一回合
  const nextTurn = () => {
    const nextTurnIndex = currentTurn + 1;
    if (nextTurnIndex >= turnOrder.length || gifts.every(g => g.owner)) {
      setGameState('finished');
      addLog('🎊 遊戲結束！');
    } else {
      setCurrentTurn(nextTurnIndex);
      setDiceResult(null);
      setSelectedGift(null);
    }
  };

  // 渲染設定頁面
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8 text-purple-900">
            🎁 白象交換遊戲
          </h1>
          
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Users className="w-6 h-6" />
              參與者設定
            </h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
                placeholder="輸入參與者姓名"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <button
                onClick={addParticipant}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                新增
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {participants.map(p => (
                <div key={p} className="flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full">
                  <span>{p}</span>
                  <button
                    onClick={() => removeParticipant(p)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Coins className="w-6 h-6" />
              遊戲設定
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">初始代幣數量</label>
                <input
                  type="number"
                  value={initialTokens}
                  onChange={(e) => setInitialTokens(parseInt(e.target.value) || 10)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">總禮物數量</label>
                <input
                  type="number"
                  value={totalGifts}
                  onChange={(e) => setTotalGifts(parseInt(e.target.value) || 12)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="3"
                />
                <p className="text-sm text-gray-500 mt-1">
                  A組: {Math.floor(totalGifts / 3)} 個 | B組: {totalGifts - Math.floor(totalGifts / 3)} 個
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={startGame}
            disabled={participants.length < 2}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xl font-bold rounded-lg hover:from-purple-700 hover:to-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            開始遊戲 🎮
          </button>
        </div>
      </div>
    );
  }

  // 渲染遊戲進行中頁面
  const currentPlayer = turnOrder[currentTurn];
  const availableGifts = gifts.filter(g => !g.owner);
  const groupAGifts = availableGifts.filter(g => g.group === 'A');
  const groupBGifts = availableGifts.filter(g => g.group === 'B');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6 text-purple-900">
          🎁 白象交換遊戲
        </h1>

        {gameState === 'finished' ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-4xl font-bold mb-6">🎊 遊戲結束！</h2>
            <div className="space-y-4">
              {turnOrder.map(player => {
                const playerGifts = gifts.filter(g => g.owner === player);
                return (
                  <div key={player} className="bg-purple-50 p-4 rounded-lg">
                    <div className="font-semibold text-lg">{player}</div>
                    <div className="text-gray-600">
                      禮物: {playerGifts.map(g => g.id).join(', ') || '無'}
                    </div>
                    <div className="text-purple-600">
                      剩餘代幣: {tokens[player]} 枚
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              重新開始
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左側：狀態看板 */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Crown className="w-5 h-5" />
                  當前狀態
                </h2>
                <div className="bg-purple-100 p-4 rounded-lg mb-4">
                  <div className="text-2xl font-bold text-purple-900">{currentPlayer}</div>
                  <div className="text-sm text-gray-600">
                    {gameState === 'playing' && !diceResult && '準備擲骰子'}
                    {gameState === 'playing' && diceResult && '選擇禮物'}
                    {gameState === 'bidding' && '拍賣中'}
                    {gameState === 'exchanging' && '選擇交換對象'}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">代幣排行榜</h2>
                <div className="space-y-2">
                  {turnOrder.map(player => (
                    <div
                      key={player}
                      className={`flex justify-between items-center p-3 rounded-lg ${
                        player === currentPlayer ? 'bg-purple-100' : 'bg-gray-50'
                      }`}
                    >
                      <span className="font-medium">{player}</span>
                      <span className="text-purple-600 font-bold">{tokens[player]} 🪙</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 中間：主遊戲區 */}
            <div className="lg:col-span-2 space-y-6">
              {gameState === 'playing' && !diceResult && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Dice6 className="w-5 h-5" />
                    骰子指令
                  </h2>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {diceCommands.map(cmd => (
                      <div key={cmd.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                        <span className="font-bold text-purple-600">{cmd.id}.</span> {cmd.text}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={rollDice}
                    className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xl font-bold rounded-lg hover:from-purple-700 hover:to-pink-700 transition"
                  >
                    🎲 擲骰子
                  </button>
                </div>
              )}

              {gameState === 'playing' && diceResult && diceResult !== 3 && diceResult !== 4 && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-xl font-semibold mb-4">選擇禮物</h2>
                  <div className="mb-4 p-4 bg-purple-100 rounded-lg">
                    <div className="text-lg font-semibold">
                      骰子結果: {diceResult} - {diceCommands[diceResult - 1].text}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(diceResult === 1 || diceResult === 5) && (
                      <div>
                        <h3 className="font-semibold mb-2">A 組禮物 ({groupAGifts.length} 個)</h3>
                        <div className="flex flex-wrap gap-2">
                          {groupAGifts.map(g => (
                            <button
                              key={g.id}
                              onClick={() => selectGift(g.id)}
                              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                            >
                              {g.id}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {(diceResult === 1 || diceResult === 6) && (
                      <div>
                        <h3 className="font-semibold mb-2">B 組禮物 ({groupBGifts.length} 個)</h3>
                        <div className="flex flex-wrap gap-2">
                          {groupBGifts.map(g => (
                            <button
                              key={g.id}
                              onClick={() => selectGift(g.id)}
                              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                            >
                              {g.id}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {gameState === 'bidding' && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-xl font-semibold mb-4">💰 拍賣模式</h2>
                  <div className="mb-4 p-4 bg-yellow-100 rounded-lg">
                    <div className="text-lg font-semibold">
                      目前最高出價: {highestBid.player || '無'} - {highestBid.amount} 枚
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {turnOrder.map(player => (
                      <div key={player} className="flex gap-2">
                        <input
                          type="number"
                          placeholder={`${player} 的出價`}
                          min="0"
                          max={tokens[player]}
                          onChange={(e) => {
                            const amount = parseInt(e.target.value) || 0;
                            if (e.target.value !== '') {
                              placeBid(player, amount);
                            }
                          }}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                        />
                        <span className="flex items-center px-3 text-gray-600">
                          / {tokens[player]} 🪙
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={confirmBid}
                      className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      確認得標
                    </button>
                    <button
                      onClick={takeSelfishly}
                      className="flex-1 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      😈 送給我 (失去所有代幣)
                    </button>
                  </div>
                </div>
              )}

              {gameState === 'exchanging' && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <ArrowLeftRight className="w-5 h-5" />
                    選擇交換對象
                  </h2>
                  <div className="space-y-2">
                    {turnOrder
                      .filter(p => p !== currentPlayer && gifts.some(g => g.owner === p))
                      .map(player => {
                        const playerGifts = gifts.filter(g => g.owner === player);
                        return (
                          <button
                            key={player}
                            onClick={() => exchangeGift(player)}
                            className="w-full p-4 bg-purple-100 hover:bg-purple-200 rounded-lg text-left transition"
                          >
                            <div className="font-semibold">{player}</div>
                            <div className="text-sm text-gray-600">
                              禮物: {playerGifts.map(g => g.id).join(', ')}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* 遊戲日誌 */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">📜 遊戲日誌</h2>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {gameLog.slice().reverse().map((log, idx) => (
                    <div key={idx} className="text-sm bg-gray-50 p-2 rounded">
                      <span className="text-gray-500">[{log.time}]</span> {log.message}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}