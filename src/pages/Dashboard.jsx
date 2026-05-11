import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { 
  FiTarget, 
  FiClock, 
  FiZap, 
  FiAward,
  FiActivity,
  FiBarChart2,
  FiPlayCircle,
  FiCheckCircle
} from 'react-icons/fi';

const Dashboard = () => {
  const [userProfile, setUserProfile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [stats, setStats] = useState({
    totalTests: 0,
    totalTime: 0,
    avgWPM: 0,
    avgAccuracy: 0,
    bestWPM: 0,
    totalErrors: 0,
  });
  const [recentTests, setRecentTests] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);

  useEffect(() => {
    const loadDashboardData = () => {
      try {
        const authDataStr = localStorage.getItem('authData');
        
        if (!authDataStr) {
          setIsAuthenticated(false);
          setUserProfile(null);
          return;
        }

        const authData = JSON.parse(authDataStr);
        const email = authData.email;
        const userData = authData.userData;
        
        if (!userData || !email) {
          setIsAuthenticated(false);
          setUserProfile(null);
          return;
        }
        
        const username = userData.username || userData.name || userData.user?.username || userData.user?.name || "User";
        
        setUserProfile({
          username: username,
          email: email,
        });
        
        setIsAuthenticated(true);
      } catch (err) {
        setIsAuthenticated(false);
        setUserProfile(null);
      }
    };

    loadDashboardData();
    window.addEventListener('storage', loadDashboardData);
    window.addEventListener('authChanged', loadDashboardData);

    return () => {
      window.removeEventListener('storage', loadDashboardData);
      window.removeEventListener('authChanged', loadDashboardData);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setStats({
        totalTests: 0,
        totalTime: 0,
        avgWPM: 0,
        avgAccuracy: 0,
        bestWPM: 0,
        totalErrors: 0,
      });
      setRecentTests([]);
      setWeeklyStats([]);
      return;
    }

    const savedTests = localStorage.getItem('typingTestHistory');
    if (savedTests) {
      const tests = JSON.parse(savedTests);
      
      // Calculate statistics
      if (tests.length > 0) {
        const totalTests = tests.length;
        const totalTime = tests.reduce((sum, test) => sum + (test.time || 0), 0);
        const totalWPM = tests.reduce((sum, test) => sum + (test.wpm || 0), 0);
        const totalAccuracy = tests.reduce((sum, test) => sum + (test.accuracy || 0), 0);
        const totalErrors = tests.reduce((sum, test) => sum + (test.errors || 0), 0);
        const bestWPM = Math.max(...tests.map(test => test.wpm || 0));

        setStats({
          totalTests,
          totalTime,
          avgWPM: Math.round(totalWPM / totalTests),
          avgAccuracy: Math.round(totalAccuracy / totalTests),
          bestWPM,
          totalErrors,
        });

        // Get recent tests (last 5)
        setRecentTests(tests.slice(-5).reverse());

        // Calculate weekly stats (last 7 days)
        const now = new Date();
        const weeklyData = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dayTests = tests.filter(test => {
            if (!test.date) return false;
            const testDate = new Date(test.date);
            return testDate.toDateString() === date.toDateString();
          });
          weeklyData.push({
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            tests: dayTests.length,
            avgWPM: dayTests.length > 0 
              ? Math.round(dayTests.reduce((sum, t) => sum + (t.wpm || 0), 0) / dayTests.length)
              : 0
          });
        }
        setWeeklyStats(weeklyData);
      }
    }
  }, [isAuthenticated]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const hours = Math.floor(mins / 60);
    if (hours > 0) {
      return `${hours}h ${mins % 60}m`;
    }
    return `${mins}m`;
  };

  const getAchievements = () => {
    const achievements = [];
    if (stats.totalTests >= 10) achievements.push({ name: 'Getting Started', icon: '🎯', color: 'text-yellow-400' });
    if (stats.totalTests >= 50) achievements.push({ name: 'Dedicated', icon: '🔥', color: 'text-orange-400' });
    if (stats.bestWPM >= 60) achievements.push({ name: 'Speed Demon', icon: '⚡', color: 'text-blue-400' });
    if (stats.bestWPM >= 100) achievements.push({ name: 'Lightning Fast', icon: '💨', color: 'text-purple-400' });
    if (stats.avgAccuracy >= 95) achievements.push({ name: 'Precision Master', icon: '🎯', color: 'text-green-400' });
    if (stats.totalTime >= 3600) achievements.push({ name: 'Marathon Runner', icon: '🏃', color: 'text-teal-400' });
    return achievements;
  };

  const statCards = [
    {
      title: 'Total Tests',
      value: stats.totalTests,
      icon: FiActivity,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      borderColor: 'border-blue-400/20'
    },
    {
      title: 'Best WPM',
      value: stats.bestWPM,
      icon: FiZap,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/10',
      borderColor: 'border-yellow-400/20'
    },
    {
      title: 'Avg Accuracy',
      value: `${stats.avgAccuracy}%`,
      icon: FiTarget,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
      borderColor: 'border-green-400/20'
    },
    {
      title: 'Practice Time',
      value: formatTime(stats.totalTime),
      icon: FiClock,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
      borderColor: 'border-purple-400/20'
    },
  ];

  const maxWeeklyWPM = Math.max(...weeklyStats.map(s => s.avgWPM), 1);

  return (
    <div className="min-h-screen bg-[#071416] text-white py-8 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-[#068a8d] mb-2">
            Welcome back{userProfile ? `, ${userProfile.username}` : ''}!
          </h1>
          <p className="text-gray-400 text-lg">Track your typing progress and improve your skills</p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
        >
          <NavLink to="/typing-test">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-r from-[#068a8d] to-[#0a9fa3] rounded-xl p-6 cursor-pointer shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center gap-4">
                <div className="bg-white/20 rounded-lg p-3">
                  <FiPlayCircle className="text-3xl" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">Start Typing Test</h3>
                  <p className="text-white/80 text-sm">Practice your typing skills</p>
                </div>
              </div>
            </motion.div>
          </NavLink>
          
          <NavLink to="/leaderboard">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-r from-[#0D1E2A] to-[#0f2838] border border-[#068a8d]/30 rounded-xl p-6 cursor-pointer hover:border-[#068a8d]/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="bg-[#068a8d]/20 rounded-lg p-3">
                  <FiAward className="text-3xl text-[#068a8d]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">View Leaderboard</h3>
                  <p className="text-gray-400 text-sm">See how you rank</p>
                </div>
              </div>
            </motion.div>
          </NavLink>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className={`bg-[#0D1E2A] rounded-xl p-6 border ${card.borderColor} shadow-lg`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${card.bgColor} rounded-lg p-3`}>
                    <Icon className={`text-2xl ${card.color}`} />
                  </div>
                </div>
                <div className="text-gray-400 text-sm mb-1">{card.title}</div>
                <div className={`text-3xl font-bold ${card.color}`}>{card.value}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly Performance Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-2 bg-[#0D1E2A] rounded-xl p-6 border border-gray-800 shadow-lg"
          >
            <div className="flex items-center gap-3 mb-6">
              <FiBarChart2 className="text-2xl text-[#068a8d]" />
              <h2 className="text-2xl font-bold">Weekly Performance</h2>
            </div>
            
            {weeklyStats.length > 0 ? (
              <div className="space-y-4">
                {weeklyStats.map((day, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-12 text-sm text-gray-400">{day.day}</div>
                    <div className="flex-1 flex items-center gap-2">
                      <div className="flex-1 bg-gray-800 rounded-full h-8 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(day.avgWPM / maxWeeklyWPM) * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
                          className="bg-gradient-to-r from-[#068a8d] to-[#0a9fa3] h-full rounded-full flex items-center justify-end pr-2"
                        >
                          {day.avgWPM > 0 && (
                            <span className="text-xs font-semibold text-white">{day.avgWPM}</span>
                          )}
                        </motion.div>
                      </div>
                      <div className="w-16 text-right text-sm text-gray-400">
                        {day.tests} {day.tests === 1 ? 'test' : 'tests'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <FiBarChart2 className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No data available yet</p>
                <p className="text-sm mt-1">Start practicing to see your weekly progress!</p>
              </div>
            )}
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-[#0D1E2A] rounded-xl p-6 border border-gray-800 shadow-lg"
          >
            <div className="flex items-center gap-3 mb-6">
              <FiAward className="text-2xl text-[#068a8d]" />
              <h2 className="text-2xl font-bold">Achievements</h2>
            </div>
            
            {getAchievements().length > 0 ? (
              <div className="space-y-3">
                {getAchievements().map((achievement, index) => (
                  <motion.div
                    key={achievement.name}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                    className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg"
                  >
                    <span className="text-2xl">{achievement.icon}</span>
                    <span className={`font-semibold ${achievement.color}`}>{achievement.name}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <FiAward className="text-4xl mx-auto mb-3 opacity-50" />
                <p className="text-sm">Complete tests to unlock achievements!</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-[#0D1E2A] rounded-xl p-6 border border-gray-800 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-6">
            <FiActivity className="text-2xl text-[#068a8d]" />
            <h2 className="text-2xl font-bold">Recent Activity</h2>
          </div>
          
          {recentTests.length > 0 ? (
            <div className="space-y-3">
              {recentTests.map((test, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-[#068a8d]/20 rounded-lg p-2">
                      <FiCheckCircle className="text-[#068a8d]" />
                    </div>
                    <div>
                      <div className="font-semibold">
                        {test.language || 'N/A'} - {test.difficulty || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-400">
                        {test.date ? new Date(test.date).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm text-gray-400">WPM</div>
                      <div className="text-lg font-bold text-[#068a8d]">{test.wpm || 0}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-400">Accuracy</div>
                      <div className="text-lg font-bold text-green-400">{test.accuracy || 0}%</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <FiActivity className="text-4xl mx-auto mb-3 opacity-50" />
              <p>No recent activity</p>
              <p className="text-sm mt-1">Start your first typing test to see your activity here!</p>
            </div>
          )}
        </motion.div>

        {/* Progress Indicator */}
        {stats.totalTests > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-8 bg-[#0D1E2A] rounded-xl p-6 border border-gray-800 shadow-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Overall Progress</h3>
              <span className="text-[#068a8d] font-semibold">
                {Math.min(Math.round((stats.totalTests / 100) * 100), 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((stats.totalTests / 100) * 100, 100)}%` }}
                transition={{ duration: 1, delay: 0.9 }}
                className="bg-gradient-to-r from-[#068a8d] to-[#0a9fa3] h-full rounded-full"
              />
            </div>
            <p className="text-sm text-gray-400 mt-2">
              {stats.totalTests} tests completed • Keep practicing to reach 100 tests!
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;