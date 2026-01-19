import React, { useState, useEffect, useCallback } from 'react';
import { Coins, TrendingUp, Zap, Building2, Cpu, Globe, Rocket, Trophy, User, LogIn } from 'lucide-react';

export default function SolClicker() {
  const [sol, setSol] = useState(0);
  const [totalSol, setTotalSol] = useState(0);
  const [solPerSecond, setSolPerSecond] = useState(0);
  const [clickPower, setClickPower] = useState(1);
  const [clickAnimation, setClickAnimation] = useState(false);
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [tempUsername, setTempUsername] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [showLeaderboard, setShowLeaderboard] = useState(true);

  const initialUpgrades = [
    { id: 1, name: 'Paper Wallet', iconName: 'Coins', cost: 15, owned: 0, sps: 0.1, desc: 'A basic wallet' },
    { id: 2, name: 'Hardware Wallet', iconName: 'Cpu', cost: 100, owned: 0, sps: 1, desc: 'Secure storage' },
    { id: 3, name: 'Validator Node', iconName: 'Building2', cost: 1100, owned: 0, sps: 8, desc: 'Earn staking rewards' },
    { id: 4, name: 'DeFi Protocol', iconName: 'TrendingUp', cost: 12000, owned: 0, sps: 47, desc: 'Automated yields' },
    { id: 5, name: 'NFT Marketplace', iconName: 'Globe', cost: 130000, owned: 0, sps: 260, desc: 'Trading fees flow in' },
    { id: 6, name: 'Blockchain Network', iconName: 'Rocket', cost: 1400000, owned: 0, sps: 1400, desc: 'Your own L1' }
  ];

  const [upgrades, setUpgrades] = useState(initialUpgrades);

  const [powerUps, setPowerUps] = useState([
    { id: 1, name: 'Better Clicks', cost: 100, power: 2, owned: 0, desc: '+1 SOL per click' },
    { id: 2, name: 'Mega Clicks', cost: 500, power: 5, owned: 0, desc: '+4 SOL per click' },
    { id: 3, name: 'Ultra Clicks', cost: 2500, power: 10, owned: 0, desc: '+9 SOL per click' }
  ]);

  const getIcon = (iconName) => {
    const icons = {
      'Coins': Coins,
      'Cpu': Cpu,
      'Building2': Building2,
      'TrendingUp': TrendingUp,
      'Globe': Globe,
      'Rocket': Rocket
    };
    return icons[iconName] || Coins;
  };

  // Load user data on mount
  useEffect(() => {
    loadUserData();
    loadLeaderboard();
    const interval = setInterval(loadLeaderboard, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadUserData = async () => {
    try {
      const userResult = await window.storage.get('sol-clicker-user');
      if (userResult && userResult.value) {
        const userData = JSON.parse(userResult.value);
        setUsername(userData.username);
        setIsLoggedIn(true);
        
        const gameResult = await window.storage.get(`sol-clicker-game-${userData.username}`);
        if (gameResult && gameResult.value) {
          const gameData = JSON.parse(gameResult.value);
          setSol(gameData.sol || 0);
          setTotalSol(gameData.totalSol || 0);
          setClickPower(gameData.clickPower || 1);
          setUpgrades(gameData.upgrades || initialUpgrades);
          setPowerUps(gameData.powerUps || powerUps);
        }
      }
    } catch (error) {
      console.log('No saved user data found');
    }
  };

  const loadLeaderboard = async () => {
    try {
      const result = await window.storage.list('sol-leaderboard:', true);
      if (result && result.keys) {
        const scores = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await window.storage.get(key, true);
              return data ? JSON.parse(data.value) : null;
            } catch {
              return null;
            }
          })
        );
        
        const validScores = scores.filter(s => s !== null);
        validScores.sort((a, b) => b.totalSol - a.totalSol);
        setLeaderboard(validScores.slice(0, 10));
      }
    } catch (error) {
      console.log('Error loading leaderboard:', error);
    }
  };

  const saveGameData = useCallback(async () => {
    if (!isLoggedIn || !username) return;
    
    try {
      const gameData = {
        sol,
        totalSol,
        clickPower,
        upgrades,
        powerUps
      };
      
      await window.storage.set(`sol-clicker-game-${username}`, JSON.stringify(gameData));
      
      const leaderboardData = {
        username,
        totalSol,
        solPerSecond,
        lastUpdated: Date.now()
      };
      await window.storage.set(`sol-leaderboard:${username}`, JSON.stringify(leaderboardData), true);
    } catch (error) {
      console.log('Error saving game data:', error);
    }
  }, [isLoggedIn, username, sol, totalSol, clickPower, upgrades, powerUps, solPerSecond]);

  useEffect(() => {
    if (isLoggedIn) {
      const interval = setInterval(saveGameData, 3000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, saveGameData]);

  const handleLogin = async () => {
    if (tempUsername.trim().length < 2) {
      alert('Username must be at least 2 characters!');
      return;
    }
    
    try {
      const userData = { username: tempUsername.trim() };
      await window.storage.set('sol-clicker-user', JSON.stringify(userData));
      setUsername(tempUsername.trim());
      setIsLoggedIn(true);
      setTempUsername('');
      
      const gameResult = await window.storage.get(`sol-clicker-game-${tempUsername.trim()}`);
      if (gameResult && gameResult.value) {
        const gameData = JSON.parse(gameResult.value);
        setSol(gameData.sol || 0);
        setTotalSol(gameData.totalSol || 0);
        setClickPower(gameData.clickPower || 1);
        setUpgrades(gameData.upgrades || initialUpgrades);
        setPowerUps(gameData.powerUps || powerUps);
      }
    } catch (error) {
      console.log('Error logging in:', error);
    }
  };

  useEffect(() => {
    const sps = upgrades.reduce((acc, upgrade) => acc + (upgrade.owned * upgrade.sps), 0);
    setSolPerSecond(sps);
  }, [upgrades]);

  useEffect(() => {
    if (solPerSecond > 0) {
      const interval = setInterval(() => {
        setSol(prev => prev + solPerSecond / 10);
        setTotalSol(prev => prev + solPerSecond / 10);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [solPerSecond]);

  const handleClick = useCallback(() => {
    setSol(prev => prev + clickPower);
    setTotalSol(prev => prev + clickPower);
    setClickAnimation(true);
    setTimeout(() => setClickAnimation(false), 100);
  }, [clickPower]);

  const buyUpgrade = (upgrade) => {
    if (sol >= upgrade.cost) {
      setSol(prev => prev - upgrade.cost);
      setUpgrades(prev => prev.map(u => 
        u.id === upgrade.id 
          ? { ...u, owned: u.owned + 1, cost: Math.floor(u.cost * 1.15) }
          : u
      ));
    }
  };

  const buyPowerUp = (powerUp) => {
    if (sol >= powerUp.cost) {
      setSol(prev => prev - powerUp.cost);
      setClickPower(prev => prev + (powerUp.power - (powerUp.owned > 0 ? powerUps.find(p => p.id === powerUp.id - 1)?.power || 1 : 1)));
      setPowerUps(prev => prev.map(p => 
        p.id === powerUp.id 
          ? { ...p, owned: p.owned + 1, cost: Math.floor(p.cost * 2) }
          : p
      ));
    }
  };

  const formatNumber = (num) => {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(1);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-md w-full">
          <div className="text-center mb-6">
            <Coins className="w-20 h-20 mx-auto mb-4 text-yellow-400" />
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              SOL Clicker
            </h1>
            <p className="text-purple-300">Enter your username to start!</p>
          </div>
          
          <div className="space-y-4">
            <input
              type="text"
              value={tempUsername}
              onChange={(e) => setTempUsername(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="Enter username (e.g., Jerry)"
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
              maxLength={20}
            />
            <button
              onClick={handleLogin}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Start Playing
            </button>
          </div>
          
          <p className="text-xs text-gray-400 mt-4 text-center">
            Your progress will be saved automatically. All player data is visible on the shared leaderboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            SOL Clicker
          </h1>
          <div className="flex items-center justify-center gap-2 text-purple-300">
            <User className="w-4 h-4" />
            <span>Playing as: <span className="font-semibold text-white">{username}</span></span>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
              <div className="space-y-3">
                <div>
                  <p className="text-purple-300 text-sm">Current SOL</p>
                  <p className="text-3xl font-bold">{formatNumber(sol)}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Per Second</p>
                  <p className="text-xl font-semibold text-green-400">{formatNumber(solPerSecond)}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Total Earned</p>
                  <p className="text-lg">{formatNumber(totalSol)}</p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm">Click Power</p>
                  <p className="text-lg text-yellow-400">{clickPower} SOL</p>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleClick}
                className={`w-48 h-48 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 active:scale-95 transition-all duration-100 shadow-2xl border-4 border-white/30 flex items-center justify-center ${
                  clickAnimation ? 'scale-95' : ''
                }`}
              >
                <Coins className="w-24 h-24" strokeWidth={1.5} />
              </button>
            </div>

            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="w-full py-2 bg-yellow-500/20 hover:bg-yellow-500/30 rounded-lg border-2 border-yellow-500/50 font-semibold flex items-center justify-center gap-2"
            >
              <Trophy className="w-5 h-5" />
              {showLeaderboard ? 'Hide' : 'Show'} Leaderboard
            </button>

            {showLeaderboard && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Top Players
                </h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {leaderboard.map((player, index) => (
                    <div
                      key={player.username}
                      className={`p-2 rounded-lg ${
                        player.username === username
                          ? 'bg-purple-500/30 border border-purple-400'
                          : 'bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${
                            index === 0 ? 'text-yellow-400' :
                            index === 1 ? 'text-gray-300' :
                            index === 2 ? 'text-orange-400' :
                            'text-gray-400'
                          }`}>
                            #{index + 1}
                          </span>
                          <span className="font-semibold text-sm truncate max-w-[100px]">
                            {player.username}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{formatNumber(player.totalSol)}</div>
                          <div className="text-xs text-green-400">{formatNumber(player.solPerSecond)}/s</div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {leaderboard.length === 0 && (
                    <p className="text-gray-400 text-sm text-center py-4">No players yet. Be the first!</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
              <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                Click Power Upgrades
              </h2>
              <div className="grid md:grid-cols-3 gap-3">
                {powerUps.map(powerUp => (
                  <button
                    key={powerUp.id}
                    onClick={() => buyPowerUp(powerUp)}
                    disabled={sol < powerUp.cost}
                    className={`p-3 rounded-xl transition-all ${
                      sol >= powerUp.cost
                        ? 'bg-yellow-500/20 hover:bg-yellow-500/30 border-2 border-yellow-500/50 cursor-pointer'
                        : 'bg-gray-500/20 border-2 border-gray-500/30 cursor-not-allowed opacity-50'
                    }`}
                  >
                    <div className="font-bold">{powerUp.name}</div>
                    <div className="text-xs text-gray-300 mt-1">{powerUp.desc}</div>
                    <div className="text-yellow-400 font-semibold mt-2 text-sm">{formatNumber(powerUp.cost)} SOL</div>
                    {powerUp.owned > 0 && (
                      <div className="text-xs text-green-400 mt-1">Owned: {powerUp.owned}</div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
              <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-400" />
                Production Upgrades
              </h2>
              <div className="space-y-2">
                {upgrades.map(upgrade => {
                  const Icon = getIcon(upgrade.iconName);
                  return (
                    <button
                      key={upgrade.id}
                      onClick={() => buyUpgrade(upgrade)}
                      disabled={sol < upgrade.cost}
                      className={`w-full p-3 rounded-xl transition-all flex items-center justify-between ${
                        sol >= upgrade.cost
                          ? 'bg-blue-500/20 hover:bg-blue-500/30 border-2 border-blue-500/50 cursor-pointer'
                          : 'bg-gray-500/20 border-2 border-gray-500/30 cursor-not-allowed opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-7 h-7" />
                        <div className="text-left">
                          <div className="font-bold">{upgrade.name}</div>
                          <div className="text-xs text-gray-300">{upgrade.desc}</div>
                          <div className="text-xs text-green-400">+{upgrade.sps} SOL/sec</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-blue-400 font-semibold text-sm">{formatNumber(upgrade.cost)} SOL</div>
                        {upgrade.owned > 0 && (
                          <div className="text-xs text-purple-300">Owned: {upgrade.owned}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}