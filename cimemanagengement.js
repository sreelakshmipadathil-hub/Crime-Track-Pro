import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, AlertCircle, TrendingUp, MapPin, Users, FileText, Shield, ChevronRight, Calendar, Clock, Filter, Download, Eye, Edit, Trash2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function CrimeManagementSystem() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCase, setSelectedCase] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [emergencyAlert, setEmergencyAlert] = useState(false);
  const [emergencyLocation, setEmergencyLocation] = useState(null);
  
  // Use refs to persist across renders
  const audioContextRef = useRef(null);
  const beepIntervalRef = useRef(null);

  // Emergency alert beeping function
  const startEmergencyAlert = () => {
    // First stop any existing alert
    if (beepIntervalRef.current) {
      clearInterval(beepIntervalRef.current);
      beepIntervalRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {
        // Already closed
      }
      audioContextRef.current = null;
    }
    
    setEmergencyAlert(true);
    
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setEmergencyLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString()
          });
        },
        (error) => {
          console.error('Location error:', error);
          // Set a default location if geolocation fails
          setEmergencyLocation({
            lat: 40.7580,
            lng: -73.9855,
            accuracy: null,
            timestamp: new Date().toISOString(),
            error: 'Location unavailable'
          });
        }
      );
    }
    
    // Create audio context
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    audioContextRef.current = ctx;
    
    // Beeping pattern
    const beepInterval = setInterval(() => {
      if (!audioContextRef.current) return;
      
      try {
        // Create oscillator for beep sound
        const oscillator = audioContextRef.current.createOscillator();
        const gainNode = audioContextRef.current.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        
        // High-pitched urgent beep
        oscillator.frequency.value = 1000;
        oscillator.type = 'sine';
        
        // Volume envelope
        gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.2);
        
        oscillator.start(audioContextRef.current.currentTime);
        oscillator.stop(audioContextRef.current.currentTime + 0.2);
      } catch (error) {
        // Ignore audio errors
      }
    }, 400); // Beep every 400ms
    
    beepIntervalRef.current = beepInterval;
  };

  const stopEmergencyAlert = () => {
    setEmergencyAlert(false);
    setEmergencyLocation(null);
    
    // Stop beeping
    if (beepIntervalRef.current) {
      clearInterval(beepIntervalRef.current);
      beepIntervalRef.current = null;
    }
    
    // Close audio context
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {
        // Already closed
      }
      audioContextRef.current = null;
    }
  };

  // Keyboard shortcut for emergency alert (Ctrl/Cmd + Shift + E)
  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (emergencyAlert) {
          stopEmergencyAlert();
        } else {
          startEmergencyAlert();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [emergencyAlert]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current);
      }
      if (audioContextRef.current) {
        try {
          audioContextRef.current.close();
        } catch (e) {
          // Already closed
        }
      }
    };
  }, []);

  // Mock data
  const crimeStats = {
    total: 1247,
    active: 342,
    solved: 856,
    pending: 49
  };

  const trendData = [
    { month: 'Jan', crimes: 98, solved: 76 },
    { month: 'Feb', crimes: 112, solved: 89 },
    { month: 'Mar', crimes: 95, solved: 82 },
    { month: 'Apr', crimes: 108, solved: 91 },
    { month: 'May', crimes: 118, solved: 95 },
    { month: 'Jun', crimes: 103, solved: 88 }
  ];

  const crimeTypeData = [
    { type: 'Theft', value: 342, color: '#3b82f6' },
    { type: 'Assault', value: 198, color: '#8b5cf6' },
    { type: 'Vandalism', value: 156, color: '#ec4899' },
    { type: 'Fraud', value: 287, color: '#f59e0b' },
    { type: 'Other', value: 264, color: '#10b981' }
  ];

  const cases = [
    {
      id: 'CR-2024-0142',
      type: 'Armed Robbery',
      location: '1425 Oak Street',
      coordinates: { lat: 40.7580, lng: -73.9855 },
      date: '2024-03-01',
      time: '14:32',
      status: 'active',
      priority: 'high',
      officer: 'Det. Sarah Chen',
      description: 'Armed robbery at convenience store. Suspect fled on foot.',
      evidence: ['Security footage', 'Witness statements', 'Fingerprints'],
      suspects: ['Unknown male, 6ft, dark clothing']
    },
    {
      id: 'CR-2024-0141',
      type: 'Vehicle Theft',
      location: '789 Pine Avenue',
      coordinates: { lat: 40.7489, lng: -73.9680 },
      date: '2024-02-28',
      time: '22:15',
      status: 'solved',
      priority: 'medium',
      officer: 'Off. Marcus Johnson',
      description: 'Black sedan stolen from parking lot. Vehicle recovered.',
      evidence: ['CCTV footage', 'License plate data'],
      suspects: ['John Doe - arrested']
    },
    {
      id: 'CR-2024-0140',
      type: 'Burglary',
      location: '2301 Maple Drive',
      coordinates: { lat: 40.7614, lng: -73.9776 },
      date: '2024-02-27',
      time: '03:45',
      status: 'pending',
      priority: 'high',
      officer: 'Det. Emily Rodriguez',
      description: 'Residential break-in. Electronics and jewelry stolen.',
      evidence: ['Forced entry photos', 'Footprint casts'],
      suspects: ['Under investigation']
    },
    {
      id: 'CR-2024-0139',
      type: 'Assault',
      location: '445 Elm Street',
      coordinates: { lat: 40.7505, lng: -73.9934 },
      date: '2024-02-26',
      time: '19:20',
      status: 'active',
      priority: 'high',
      officer: 'Det. Sarah Chen',
      description: 'Physical altercation outside nightclub. Victim hospitalized.',
      evidence: ['Medical reports', 'Witness testimony'],
      suspects: ['Michael Smith - questioned']
    },
    {
      id: 'CR-2024-0138',
      type: 'Vandalism',
      location: 'Central Park',
      coordinates: { lat: 40.7829, lng: -73.9654 },
      date: '2024-02-25',
      time: '01:10',
      status: 'solved',
      priority: 'low',
      officer: 'Off. David Kim',
      description: 'Graffiti on public property. Suspects identified and charged.',
      evidence: ['Photos', 'Paint samples'],
      suspects: ['Two juveniles - charged']
    },
    {
      id: 'CR-2024-0137',
      type: 'Theft',
      location: '890 Broadway',
      coordinates: { lat: 40.7438, lng: -73.9887 },
      date: '2024-02-24',
      time: '16:45',
      status: 'active',
      priority: 'medium',
      officer: 'Off. Lisa Anderson',
      description: 'Shoplifting incident at retail store.',
      evidence: ['Store footage', 'Product list'],
      suspects: ['Female suspect, fled scene']
    },
    {
      id: 'CR-2024-0136',
      type: 'Fraud',
      location: '567 5th Avenue',
      coordinates: { lat: 40.7556, lng: -73.9787 },
      date: '2024-02-23',
      time: '11:20',
      status: 'active',
      priority: 'medium',
      officer: 'Det. Emily Rodriguez',
      description: 'Credit card fraud at electronics store.',
      evidence: ['Transaction records', 'CCTV'],
      suspects: ['Under investigation']
    },
    {
      id: 'CR-2024-0135',
      type: 'Assault',
      location: '234 West Street',
      coordinates: { lat: 40.7321, lng: -74.0098 },
      date: '2024-02-22',
      time: '23:30',
      status: 'solved',
      priority: 'high',
      officer: 'Sgt. Michael Brooks',
      description: 'Bar fight, multiple injuries.',
      evidence: ['Medical reports', 'Bar footage'],
      suspects: ['Three suspects arrested']
    }
  ];

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const StatusBadge = ({ status }) => {
    const styles = {
      active: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      solved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      pending: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}>
        {status.toUpperCase()}
      </span>
    );
  };

  const PriorityBadge = ({ priority }) => {
    const styles = {
      high: 'text-red-400',
      medium: 'text-amber-400',
      low: 'text-gray-400'
    };
    return (
      <span className={`text-xs font-medium ${styles[priority]}`}>
        {priority.toUpperCase()} PRIORITY
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  CrimeTrack Pro
                </h1>
                <p className="text-xs text-gray-400 font-medium">Law Enforcement Management System</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative group">
                <button 
                  onClick={emergencyAlert ? stopEmergencyAlert : startEmergencyAlert}
                  className={`${
                    emergencyAlert 
                      ? 'bg-red-600 hover:bg-red-700 animate-pulse' 
                      : 'bg-red-600/20 hover:bg-red-600/30 border-2 border-red-500'
                  } px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-lg ${
                    emergencyAlert ? 'shadow-red-500/50' : 'shadow-red-500/25'
                  }`}
                >
                  <AlertCircle className={`w-5 h-5 ${emergencyAlert ? 'animate-spin' : ''}`} />
                  {emergencyAlert ? 'STOP ALERT' : 'EMERGENCY ALERT'}
                </button>
                {!emergencyAlert && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    Press Ctrl+Shift+E
                  </div>
                )}
              </div>
              <button 
                onClick={() => setShowReportModal(true)}
                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 px-6 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
              >
                <Plus className="w-4 h-4" />
                Report Crime
              </button>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center cursor-pointer ring-2 ring-blue-500/20">
                <span className="text-sm font-bold">SC</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Emergency Alert Banner */}
      {emergencyAlert && (
        <div className="bg-red-600 border-y-4 border-red-400 py-4 px-6 animate-pulse">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <AlertCircle className="w-8 h-8 animate-spin" />
              <div>
                <h2 className="text-xl font-bold">🚨 EMERGENCY ALERT ACTIVE 🚨</h2>
                <p className="text-sm font-semibold">All units have been notified. Help is on the way.</p>
              </div>
            </div>
            <button
              onClick={stopEmergencyAlert}
              className="bg-white text-red-600 px-6 py-2 rounded-lg font-bold hover:bg-red-50 transition-all"
            >
              STOP ALERT
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-slate-900/50 border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {[
              { id: 'dashboard', icon: TrendingUp, label: 'Dashboard' },
              { id: 'cases', icon: FileText, label: 'Cases' },
              { id: 'map', icon: MapPin, label: 'Crime Map' },
              { id: 'officers', icon: Users, label: 'Officers' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-semibold text-sm flex items-center gap-2 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                    : 'border-transparent text-gray-400 hover:text-gray-300 hover:bg-slate-800/30'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Emergency Alert Notification */}
            {emergencyAlert && (
              <div className="bg-gradient-to-r from-red-600 to-red-500 border-2 border-red-400 rounded-2xl p-6 shadow-2xl shadow-red-500/50">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold mb-2">🚨 Emergency Alert Broadcast Active</h3>
                    <p className="text-red-100 mb-4 text-lg">
                      All available units in the area have been notified and are responding to your emergency.
                      Emergency services are being dispatched to your location.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                      <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/20">
                        <div className="text-xs font-semibold text-red-100 mb-1">Alert Started</div>
                        <div className="font-bold">{new Date().toLocaleTimeString()}</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/20">
                        <div className="text-xs font-semibold text-red-100 mb-1">Units Notified</div>
                        <div className="font-bold">12 Officers</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/20">
                        <div className="text-xs font-semibold text-red-100 mb-1">Estimated Response</div>
                        <div className="font-bold">3-5 minutes</div>
                      </div>
                    </div>
                    {emergencyLocation && (
                      <div className="bg-white/10 backdrop-blur rounded-lg p-3 border border-white/20">
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <div className="text-xs font-semibold text-red-100 mb-1">Your Location</div>
                            <div className="font-mono text-sm">
                              {emergencyLocation.lat.toFixed(6)}, {emergencyLocation.lng.toFixed(6)}
                            </div>
                            {emergencyLocation.accuracy && (
                              <div className="text-xs text-red-100 mt-1">
                                Accuracy: ±{Math.round(emergencyLocation.accuracy)}m
                              </div>
                            )}
                            {emergencyLocation.error && (
                              <div className="text-xs text-red-100 mt-1">
                                ⚠️ {emergencyLocation.error} - Using default location
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              setActiveTab('map');
                              setSelectedCase({
                                id: 'EMERGENCY-LIVE',
                                type: 'Emergency Alert',
                                location: 'Current Location',
                                coordinates: emergencyLocation,
                                date: new Date().toLocaleDateString(),
                                time: new Date().toLocaleTimeString(),
                                status: 'active',
                                priority: 'high',
                                officer: 'Multiple Units Responding',
                                description: 'Active emergency alert - units are being dispatched to this location.',
                                evidence: [],
                                suspects: []
                              });
                            }}
                            className="bg-white text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-50 transition-all"
                          >
                            View on Map
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={stopEmergencyAlert}
                    className="bg-white text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-red-50 transition-all flex-shrink-0"
                  >
                    Stop Alert
                  </button>
                </div>
              </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Cases', value: crimeStats.total, icon: FileText, color: 'blue', trend: '+12%' },
                { label: 'Active Cases', value: crimeStats.active, icon: AlertCircle, color: 'amber', trend: '+5%' },
                { label: 'Solved Cases', value: crimeStats.solved, icon: CheckCircle, color: 'emerald', trend: '+18%' },
                { label: 'Pending Review', value: crimeStats.pending, icon: Clock, color: 'purple', trend: '-3%' }
              ].map((stat, idx) => (
                <div key={idx} className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6 hover:border-slate-700/50 transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 bg-${stat.color}-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
                    </div>
                    <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                      {stat.trend}
                    </span>
                  </div>
                  <div className="text-3xl font-bold mb-1">{stat.value.toLocaleString()}</div>
                  <div className="text-sm text-gray-400 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Trend Chart */}
              <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                  Crime Trends
                </h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="crimes" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6' }} name="Reported" />
                    <Line type="monotone" dataKey="solved" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981' }} name="Solved" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Crime Types */}
              <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-400" />
                  Crime Distribution
                </h3>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={crimeTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={90}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {crimeTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Cases */}
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  Recent Cases
                </h3>
                <button 
                  onClick={() => setActiveTab('cases')}
                  className="text-sm font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  View All
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                {cases.slice(0, 5).map(crime => (
                  <div 
                    key={crime.id}
                    className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-4 hover:border-blue-500/30 hover:bg-slate-800/50 transition-all cursor-pointer"
                    onClick={() => {
                      setSelectedCase(crime);
                      setActiveTab('cases');
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-blue-400">{crime.id}</span>
                          <StatusBadge status={crime.status} />
                          <PriorityBadge priority={crime.priority} />
                        </div>
                        <h4 className="font-semibold mb-1">{crime.type}</h4>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {crime.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {crime.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {crime.officer}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cases' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by case ID, type, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="solved">Solved</option>
                    <option value="pending">Pending</option>
                  </select>
                  <button className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 hover:bg-slate-800 transition-all">
                    <Filter className="w-5 h-5" />
                  </button>
                  <button className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 hover:bg-slate-800 transition-all">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Cases List */}
            {selectedCase ? (
              <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-8">
                <button
                  onClick={() => setSelectedCase(null)}
                  className="text-sm font-semibold text-blue-400 hover:text-blue-300 mb-6 flex items-center gap-2"
                >
                  ← Back to Cases
                </button>
                
                <div className="space-y-6">
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-3xl font-bold mb-2">{selectedCase.type}</h2>
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-blue-400">{selectedCase.id}</span>
                          <StatusBadge status={selectedCase.status} />
                          <PriorityBadge priority={selectedCase.priority} />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all">
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button className="bg-red-600/20 hover:bg-red-600/30 text-red-400 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all border border-red-500/30">
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 mb-2">Location</h3>
                        <p className="text-lg flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-blue-400" />
                          {selectedCase.location}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 mb-2">Date & Time</h3>
                        <p className="text-lg flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-blue-400" />
                          {selectedCase.date} at {selectedCase.time}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 mb-2">Assigned Officer</h3>
                        <p className="text-lg flex items-center gap-2">
                          <Users className="w-5 h-5 text-blue-400" />
                          {selectedCase.officer}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 mb-2">Evidence Collected</h3>
                        <div className="space-y-2">
                          {selectedCase.evidence.map((item, idx) => (
                            <div key={idx} className="bg-slate-800/30 border border-slate-700/30 rounded-lg px-3 py-2 text-sm flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 mb-2">Suspects</h3>
                        <div className="space-y-2">
                          {selectedCase.suspects.map((suspect, idx) => (
                            <div key={idx} className="bg-slate-800/30 border border-slate-700/30 rounded-lg px-3 py-2 text-sm flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-400" />
                              {suspect}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Description</h3>
                    <p className="text-gray-300 leading-relaxed bg-slate-800/30 border border-slate-700/30 rounded-xl p-4">
                      {selectedCase.description}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCases.map(crime => (
                  <div 
                    key={crime.id}
                    className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6 hover:border-blue-500/30 hover:bg-slate-900/70 transition-all cursor-pointer"
                    onClick={() => setSelectedCase(crime)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="font-bold text-xl text-blue-400">{crime.id}</span>
                          <StatusBadge status={crime.status} />
                          <PriorityBadge priority={crime.priority} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">{crime.type}</h3>
                        <p className="text-gray-400 mb-4">{crime.description}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                          <span className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {crime.location}
                          </span>
                          <span className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {crime.date}
                          </span>
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            {crime.time}
                          </span>
                          <span className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            {crime.officer}
                          </span>
                        </div>
                      </div>
                      <button className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all border border-blue-500/30">
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-6">
            {/* Map Controls */}
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-400" />
                    Live Crime Map
                  </h3>
                  <div className="flex items-center gap-2">
                    <select 
                      value={filterStatus} 
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="bg-slate-800/50 border border-slate-700/50 rounded-lg px-3 py-1.5 text-sm"
                    >
                      <option value="all">All Cases</option>
                      <option value="active">Active Only</option>
                      <option value="solved">Solved Only</option>
                      <option value="pending">Pending Only</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-gray-400">Active ({cases.filter(c => c.status === 'active').length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                    <span className="text-gray-400">Solved ({cases.filter(c => c.status === 'solved').length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                    <span className="text-gray-400">Pending ({cases.filter(c => c.status === 'pending').length})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Map */}
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
              <div className="relative w-full h-[600px] bg-slate-800/30 rounded-xl overflow-hidden">
                {/* Map Background - City Grid */}
                <svg className="w-full h-full" viewBox="0 0 1000 600">
                  {/* Grid lines representing streets */}
                  <defs>
                    <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#334155" strokeWidth="0.5" opacity="0.3"/>
                    </pattern>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  
                  <rect width="1000" height="600" fill="url(#grid)" />
                  
                  {/* Major Streets */}
                  <line x1="0" y1="150" x2="1000" y2="150" stroke="#475569" strokeWidth="2" opacity="0.5" />
                  <line x1="0" y1="300" x2="1000" y2="300" stroke="#475569" strokeWidth="2" opacity="0.5" />
                  <line x1="0" y1="450" x2="1000" y2="450" stroke="#475569" strokeWidth="2" opacity="0.5" />
                  <line x1="250" y1="0" x2="250" y2="600" stroke="#475569" strokeWidth="2" opacity="0.5" />
                  <line x1="500" y1="0" x2="500" y2="600" stroke="#475569" strokeWidth="2" opacity="0.5" />
                  <line x1="750" y1="0" x2="750" y2="600" stroke="#475569" strokeWidth="2" opacity="0.5" />

                  {/* Street Labels */}
                  <text x="20" y="140" fill="#64748b" fontSize="10" fontWeight="bold">Broadway</text>
                  <text x="20" y="290" fill="#64748b" fontSize="10" fontWeight="bold">5th Avenue</text>
                  <text x="20" y="440" fill="#64748b" fontSize="10" fontWeight="bold">Park Avenue</text>
                  <text x="260" y="30" fill="#64748b" fontSize="10" fontWeight="bold">Oak St</text>
                  <text x="510" y="30" fill="#64748b" fontSize="10" fontWeight="bold">Pine St</text>
                  <text x="760" y="30" fill="#64748b" fontSize="10" fontWeight="bold">Elm St</text>

                  {/* Plot Crime Locations */}
                  {cases
                    .filter(c => filterStatus === 'all' || c.status === filterStatus)
                    .map((crime, idx) => {
                      // Convert lat/lng to SVG coordinates
                      const x = ((crime.coordinates.lng + 74.02) / 0.05) * 1000;
                      const y = ((40.79 - crime.coordinates.lat) / 0.06) * 600;
                      
                      const colors = {
                        active: '#ef4444',
                        solved: '#10b981',
                        pending: '#f59e0b'
                      };

                      return (
                        <g key={crime.id}>
                          {/* Pulsing circle for active cases */}
                          {crime.status === 'active' && (
                            <circle
                              cx={x}
                              cy={y}
                              r="20"
                              fill={colors[crime.status]}
                              opacity="0.2"
                              className="animate-ping"
                            />
                          )}
                          
                          {/* Crime marker */}
                          <circle
                            cx={x}
                            cy={y}
                            r="8"
                            fill={colors[crime.status]}
                            stroke="#1e293b"
                            strokeWidth="2"
                            filter="url(#glow)"
                            className="cursor-pointer hover:r-12 transition-all"
                            onClick={() => setSelectedCase(crime)}
                          />
                          
                          {/* Case ID label */}
                          <text
                            x={x}
                            y={y - 15}
                            fill="#e2e8f0"
                            fontSize="9"
                            fontWeight="bold"
                            textAnchor="middle"
                            className="pointer-events-none"
                          >
                            {crime.id.split('-')[2]}
                          </text>
                        </g>
                      );
                    })}

                  {/* Emergency Alert Location */}
                  {emergencyAlert && emergencyLocation && (
                    <g>
                      {(() => {
                        const x = ((emergencyLocation.lng + 74.02) / 0.05) * 1000;
                        const y = ((40.79 - emergencyLocation.lat) / 0.06) * 600;
                        return (
                          <>
                            {/* Large pulsing circle */}
                            <circle
                              cx={x}
                              cy={y}
                              r="40"
                              fill="#dc2626"
                              opacity="0.3"
                              className="animate-ping"
                            />
                            <circle
                              cx={x}
                              cy={y}
                              r="30"
                              fill="#dc2626"
                              opacity="0.2"
                              className="animate-pulse"
                            />
                            
                            {/* Emergency marker */}
                            <circle
                              cx={x}
                              cy={y}
                              r="12"
                              fill="#dc2626"
                              stroke="#ffffff"
                              strokeWidth="3"
                              filter="url(#glow)"
                              className="animate-pulse"
                            />
                            
                            {/* Emergency icon */}
                            <text
                              x={x}
                              y={y + 5}
                              fill="#ffffff"
                              fontSize="14"
                              fontWeight="bold"
                              textAnchor="middle"
                              className="pointer-events-none"
                            >
                              !
                            </text>
                            
                            {/* Label */}
                            <text
                              x={x}
                              y={y - 20}
                              fill="#dc2626"
                              fontSize="12"
                              fontWeight="bold"
                              textAnchor="middle"
                              className="pointer-events-none animate-pulse"
                            >
                              🚨 EMERGENCY
                            </text>
                          </>
                        );
                      })()}
                    </g>
                  )}
                </svg>

                {/* Hover Tooltip - would need state management for real implementation */}
                <div className="absolute top-4 left-4 bg-slate-800/95 backdrop-blur border border-slate-700 rounded-lg p-3 text-xs max-w-xs">
                  <div className="font-bold text-blue-400 mb-1">Map Instructions</div>
                  <div className="text-gray-300">
                    • Click on dots to view case details<br/>
                    • Active cases pulse with animation<br/>
                    • Use filter to show specific statuses<br/>
                    {emergencyAlert && (
                      <span className="text-red-400 font-semibold">
                        • 🚨 Emergency location is being tracked
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Case Details */}
            {selectedCase && (
              <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{selectedCase.type}</h3>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-blue-400">{selectedCase.id}</span>
                      <StatusBadge status={selectedCase.status} />
                      <PriorityBadge priority={selectedCase.priority} />
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedCase(null)}
                    className="text-gray-400 hover:text-gray-300"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Location</div>
                    <div className="font-semibold flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-400" />
                      {selectedCase.location}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {selectedCase.coordinates.lat.toFixed(4)}, {selectedCase.coordinates.lng.toFixed(4)}
                    </div>
                  </div>
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Date & Time</div>
                    <div className="font-semibold">{selectedCase.date}</div>
                    <div className="text-sm text-gray-400">{selectedCase.time}</div>
                  </div>
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Assigned Officer</div>
                    <div className="font-semibold">{selectedCase.officer}</div>
                  </div>
                </div>

                <div className="bg-slate-800/30 rounded-lg p-4">
                  <div className="text-xs text-gray-400 mb-2">Description</div>
                  <p className="text-gray-300">{selectedCase.description}</p>
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => {
                      setActiveTab('cases');
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <FileText className="w-4 h-4" />
                    View Full Case
                  </button>
                  <button
                    className="flex-1 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <MapPin className="w-4 h-4" />
                    Get Directions
                  </button>
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                Recent Map Activity
              </h3>
              <div className="space-y-3">
                {cases.slice(0, 3).map(crime => (
                  <div 
                    key={crime.id}
                    className="flex items-center justify-between bg-slate-800/30 rounded-lg p-3 hover:bg-slate-800/50 transition-all cursor-pointer"
                    onClick={() => setSelectedCase(crime)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        crime.status === 'active' ? 'bg-red-500 animate-pulse' :
                        crime.status === 'solved' ? 'bg-emerald-500' :
                        'bg-amber-500'
                      }`}></div>
                      <div>
                        <div className="font-semibold text-sm">{crime.type}</div>
                        <div className="text-xs text-gray-400">{crime.location}</div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">{crime.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'officers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Det. Sarah Chen', badge: 'DT-4521', cases: 23, solved: 19, rank: 'Detective' },
              { name: 'Off. Marcus Johnson', badge: 'OF-7832', cases: 15, solved: 12, rank: 'Officer' },
              { name: 'Det. Emily Rodriguez', badge: 'DT-6194', cases: 31, solved: 24, rank: 'Detective' },
              { name: 'Off. David Kim', badge: 'OF-2947', cases: 18, solved: 16, rank: 'Officer' },
              { name: 'Sgt. Michael Brooks', badge: 'SG-1256', cases: 42, solved: 38, rank: 'Sergeant' },
              { name: 'Off. Lisa Anderson', badge: 'OF-5683', cases: 12, solved: 10, rank: 'Officer' }
            ].map((officer, idx) => (
              <div key={idx} className="bg-slate-900/50 backdrop-blur border border-slate-800/50 rounded-2xl p-6 hover:border-blue-500/30 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-xl font-bold">
                    {officer.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/30">
                    {officer.rank}
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-1">{officer.name}</h3>
                <p className="text-sm text-gray-400 mb-4">Badge #{officer.badge}</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-2xl font-bold text-blue-400">{officer.cases}</div>
                    <div className="text-xs text-gray-400">Active Cases</div>
                  </div>
                  <div className="bg-slate-800/30 rounded-lg p-3">
                    <div className="text-2xl font-bold text-emerald-400">{officer.solved}</div>
                    <div className="text-xs text-gray-400">Solved</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Report Crime Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Report New Crime</h2>
              <button 
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-300"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Crime Type</label>
                <select className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20">
                  <option>Select crime type...</option>
                  <option>Theft</option>
                  <option>Assault</option>
                  <option>Burglary</option>
                  <option>Vandalism</option>
                  <option>Fraud</option>
                  <option>Vehicle Theft</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Location</label>
                <input 
                  type="text"
                  placeholder="Enter location..."
                  className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Date</label>
                  <input 
                    type="date"
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Time</label>
                  <input 
                    type="time"
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Priority Level</label>
                <select className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20">
                  <option>Select priority...</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <textarea 
                  rows={4}
                  placeholder="Provide detailed description of the incident..."
                  className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Assign Officer</label>
                <select className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20">
                  <option>Select officer...</option>
                  <option>Det. Sarah Chen</option>
                  <option>Off. Marcus Johnson</option>
                  <option>Det. Emily Rodriguez</option>
                  <option>Off. David Kim</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-xl font-semibold transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowReportModal(false);
                    // Would handle form submission here
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/25"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}