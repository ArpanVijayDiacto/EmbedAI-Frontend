import React from 'react'

const ViewAnalyticsDashboard = () => {
  return (
    <>
      <div className="flex flex-col h-full relative ">
        {/* Fixed Top Navigation Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 relative z-40">
          <div className="flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center space-x-4">
              <button
                className="flex items-center text-gray-600 hover:text-gray-800"
                onClick={handleRoleNavigate}
                aria-label="Go back"
              >
                <IconArrowLeft size={20} className="mr-1" />
              </button>
              <div className="h-7 w-px bg-gray-300"></div>
              <div className="flex items-center space-x-2 text-gray-600 text-sm">
                <span>
                  {dashboardName || (
                    <span className="italic text-gray-400">
                      Loading Dashboard Name
                    </span>
                  )}
                </span>
              </div>
            </div>
            {/* Right Section */}
            <div className="flex items-center space-x-3">
              {/* Zoom Controls Group */}
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1">
                <button
                  onClick={zoomOut}
                  className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all duration-150"
                >
                  <FiMinus className="text-gray-600 w-4 h-4" />
                </button>
                <div className="px-3 py-2 text-sm font-medium text-gray-700 min-w-[60px] text-center">
                  {Math.round(zoomLevel * 100)}%
                </div>
                <button
                  onClick={zoomIn}
                  className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all duration-150"
                >
                  <FiPlus className="text-gray-600 w-4 h-4" />
                </button>
              </div>
              {/* Action Controls Group */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={resetZoom}
                  className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-150 group"
                  title="Reset Zoom"
                >
                  <TfiArrowsHorizontal className="text-gray-600 group-hover:text-gray-800 w-4 h-4" />
                </button>
                <button
                  onClick={toggleFullscreen}
                  className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-150 group"
                  title="Toggle Fullscreen"
                >
                  <IoIosExpand className="text-gray-600 group-hover:text-gray-800 w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Main Content Area */}
        {/* ... content goes here ... */}
      </div>
    </>
  )
}

export default ViewAnalyticsDashboard