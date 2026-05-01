import React, { useState, useEffect } from 'react';
import { Play, AlertCircle, CheckCircle, Clock, Folder, Film, Eye, ChevronRight, X } from 'lucide-react';

const VideoAnalysisWireframes = () => {
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);

  // Mock data
  const mockVideos = [
    { name: 'video1.mp4', alerts: 5, category: 'Child Friendly', progress: 100, detections: [
      { frame: 120, type: 'Mild Language', confidence: 0.72, timestamp: '0:04' },
      { frame: 450, type: 'Mild Language', confidence: 0.68, timestamp: '0:15' }
    ]},
    { name: 'video2.mp4', alerts: 35, category: 'Teen Friendly', progress: 100, detections: [
      { frame: 230, type: 'Violence', confidence: 0.81, timestamp: '0:08' },
      { frame: 890, type: 'Suggestive Content', confidence: 0.75, timestamp: '0:30' },
      { frame: 1240, type: 'Violence', confidence: 0.79, timestamp: '0:41' }
    ]},
    { name: 'video3.mp4', alerts: 78, category: 'Adult Only', progress: 100, detections: [
      { frame: 310, type: 'Explicit Content', confidence: 0.92, timestamp: '0:10' },
      { frame: 620, type: 'Violence', confidence: 0.88, timestamp: '0:21' },
      { frame: 1180, type: 'Explicit Content', confidence: 0.95, timestamp: '0:39' },
      { frame: 1820, type: 'Explicit Content', confidence: 0.91, timestamp: '1:01' }
    ]},
    { name: 'video4.mp4', alerts: 0, category: 'Pending', progress: 45, detections: [] },
  ];

  const Tachometer = ({ alerts, category }) => {
    const [angle, setAngle] = useState(-90);
    
    useEffect(() => {
      // Calculate angle based on alerts (0 alerts = -90deg, 100+ alerts = 90deg)
      const targetAngle = -90 + (Math.min(alerts, 100) * 1.8);
      setAngle(targetAngle);
    }, [alerts]);

    const getColor = () => {
      if (alerts < 10) return '#10b981'; // green
      if (alerts < 50) return '#f59e0b'; // yellow
      return '#ef4444'; // red
    };

    return (
      <div className="relative w-48 h-24 mx-auto">
        {/* Background arc */}
        <svg className="w-full h-full" viewBox="0 0 200 100">
          {/* Green zone */}
          <path
            d="M 20 90 A 80 80 0 0 1 60 25"
            fill="none"
            stroke="#d1fae5"
            strokeWidth="12"
          />
          {/* Yellow zone */}
          <path
            d="M 60 25 A 80 80 0 0 1 140 25"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="12"
          />
          {/* Red zone */}
          <path
            d="M 140 25 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="#fee2e2"
            strokeWidth="12"
          />
          
          {/* Needle */}
          <line
            x1="100"
            y1="90"
            x2="100"
            y2="30"
            stroke={getColor()}
            strokeWidth="3"
            strokeLinecap="round"
            style={{
              transformOrigin: '100px 90px',
              transform: `rotate(${angle}deg)`,
              transition: 'transform 1s ease-out'
            }}
          />
          
          {/* Center dot */}
          <circle cx="100" cy="90" r="6" fill={getColor()} />
        </svg>
        
        {/* Reading display */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-center">
          <div className="text-3xl font-bold" style={{ color: getColor() }}>
            {alerts}
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">detections</div>
        </div>
      </div>
    );
  };

  const CategoryBadge = ({ category }) => {
    const colors = {
      'Child Friendly': 'bg-green-100 text-green-800 border-green-300',
      'Teen Friendly': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'Adult Only': 'bg-red-100 text-red-800 border-red-300',
      'Pending': 'bg-gray-100 text-gray-600 border-gray-300'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${colors[category]}`}>
        {category}
      </span>
    );
  };

  const DetailsModal = ({ video, onClose }) => {
    if (!video) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-8 z-50">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Film className="text-gray-600" size={24} />
              <div>
                <h2 className="font-semibold text-gray-900">{video.name}</h2>
                <CategoryBadge category={video.category} />
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          <div className="p-6">
            {/* Tachometer */}
            <div className="mb-8">
              <Tachometer alerts={video.alerts} category={video.category} />
            </div>

            {/* Detection Timeline */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <AlertCircle size={18} />
                Detection Timeline ({video.detections.length} flagged moments)
              </h3>
              
              <div className="space-y-3">
                {video.detections.map((detection, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors">
                    <div className="flex gap-4">
                      {/* Frame thumbnail placeholder */}
                      <div className="w-32 h-20 bg-gray-200 rounded flex-shrink-0 flex items-center justify-center border border-gray-300">
                        <div className="text-center">
                          <div className="text-xs text-gray-500">Frame {detection.frame}</div>
                          <div className="text-xs text-gray-400">{detection.timestamp}</div>
                        </div>
                      </div>
                      
                      {/* Detection details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="font-medium text-gray-900">{detection.type}</div>
                            <div className="text-sm text-gray-500">Timestamp: {detection.timestamp}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold text-gray-700">
                              {(detection.confidence * 100).toFixed(0)}%
                            </div>
                            <div className="text-xs text-gray-500">confidence</div>
                          </div>
                        </div>
                        
                        {/* Confidence bar */}
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${detection.confidence * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {video.detections.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Clock size={32} className="mx-auto mb-2 opacity-50" />
                  <p>Analysis in progress...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const DashboardScreen = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Video Content Analyzer</h1>
          <p className="text-sm text-gray-500 mt-1">AI-powered content safety detection</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Folder size={16} />
          Select Folder
        </button>
      </div>

      {/* Folder Path Display */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Folder size={16} />
          <span className="font-mono">C:\Users\Harshith\OneDrive\Desktop\New major\test</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-500 text-xs mb-2">
            <Film size={14} />
            TOTAL VIDEOS
          </div>
          <div className="text-2xl font-bold text-gray-900">12</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-green-600 text-xs mb-2">
            <CheckCircle size={14} />
            CHILD FRIENDLY
          </div>
          <div className="text-2xl font-bold text-green-700">5</div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-yellow-600 text-xs mb-2">
            <AlertCircle size={14} />
            TEEN FRIENDLY
          </div>
          <div className="text-2xl font-bold text-yellow-700">4</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-600 text-xs mb-2">
            <AlertCircle size={14} />
            ADULT ONLY
          </div>
          <div className="text-2xl font-bold text-red-700">3</div>
        </div>
      </div>

      {/* Action Button */}
      <button className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2">
        <Play size={18} />
        Analyze All Videos
      </button>

      {/* Video List */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="px-4 py-3 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Video Analysis Results</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {mockVideos.map((video, idx) => (
            <div key={idx} className="p-4 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <Film className="text-gray-400" size={20} />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{video.name}</div>
                    <div className="text-sm text-gray-500 mt-1">
                      {video.progress === 100 ? (
                        `${video.alerts} detections found`
                      ) : (
                        `Analyzing... ${video.progress}%`
                      )}
                    </div>
                    {video.progress < 100 && (
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                        <div 
                          className="bg-blue-600 h-1.5 rounded-full transition-all"
                          style={{ width: `${video.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CategoryBadge category={video.category} />
                  {video.progress === 100 && (
                    <button 
                      onClick={() => {
                        setSelectedVideo(video);
                        setDetailsModal(true);
                      }}
                      className="p-2 hover:bg-blue-100 rounded-lg flex items-center gap-1 text-blue-600"
                    >
                      <Eye size={18} />
                      <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ProgressScreen = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Analysis in Progress</h1>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock size={16} />
          <span>Est. 5 min remaining</span>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent" />
          <span className="text-sm text-blue-900">Processing 3 of 4 videos...</span>
        </div>
      </div>

      {/* Video Progress Cards */}
      <div className="space-y-4">
        {mockVideos.map((video, idx) => (
          <div key={idx} className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <Film className="text-gray-400" size={24} />
                <div>
                  <div className="font-medium text-gray-900">{video.name}</div>
                  <div className="text-sm text-gray-500 mt-0.5">
                    {video.progress === 100 ? 'Complete' : 'Processing...'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{video.progress}%</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {video.alerts} detections
                </div>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  video.progress === 100 ? 'bg-green-500' : 'bg-blue-600'
                }`}
                style={{ width: `${video.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ResultsScreen = () => {
    const video = mockVideos[2]; // video3.mp4 with most detections
    
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Detailed Results</h1>

        {/* Selected Video Details */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="bg-gray-100 p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Film className="text-gray-600" size={24} />
                <div>
                  <div className="font-semibold text-gray-900">{video.name}</div>
                  <div className="text-sm text-gray-500">Duration: 5:32</div>
                </div>
              </div>
              <CategoryBadge category={video.category} />
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Tachometer */}
            <Tachometer alerts={video.alerts} category={video.category} />

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-900">{video.alerts}</div>
                <div className="text-sm text-gray-600 mt-1">Total Detections</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-900">0.7</div>
                <div className="text-sm text-gray-600 mt-1">Confidence Level</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-900">{video.detections.length}</div>
                <div className="text-sm text-gray-600 mt-1">Flagged Frames</div>
              </div>
            </div>

            {/* Detection Snippets */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <AlertCircle size={18} />
                Detected Content Snippets
              </h3>
              <div className="space-y-3">
                {video.detections.map((detection, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                    <div className="flex gap-4">
                      <div className="w-32 h-20 bg-gray-200 rounded flex-shrink-0 flex items-center justify-center border border-gray-300">
                        <div className="text-center">
                          <div className="text-xs text-gray-500">Frame {detection.frame}</div>
                          <div className="text-xs text-gray-400">{detection.timestamp}</div>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="font-medium text-gray-900">{detection.type}</div>
                            <div className="text-sm text-gray-500">at {detection.timestamp}</div>
                          </div>
                          <div className="text-sm font-semibold text-gray-700">
                            {(detection.confidence * 100).toFixed(0)}% conf.
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${detection.confidence * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Screen Selector */}
        <div className="flex gap-2 mb-6 bg-white border border-gray-200 rounded-lg p-1">
          <button
            onClick={() => setActiveScreen('dashboard')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeScreen === 'dashboard'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveScreen('progress')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeScreen === 'progress'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Progress View
          </button>
          <button
            onClick={() => setActiveScreen('results')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeScreen === 'results'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Results Detail
          </button>
        </div>

        {/* Wireframe Display */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {activeScreen === 'dashboard' && <DashboardScreen />}
          {activeScreen === 'progress' && <ProgressScreen />}
          {activeScreen === 'results' && <ResultsScreen />}
        </div>
      </div>

      {/* Details Modal */}
      {detailsModal && (
        <DetailsModal 
          video={selectedVideo} 
          onClose={() => {
            setDetailsModal(false);
            setSelectedVideo(null);
          }} 
        />
      )}
    </div>
  );
};

export default VideoAnalysisWireframes;