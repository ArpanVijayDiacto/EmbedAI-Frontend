import React from 'react';
import { IconDatabase, IconUser, IconClock } from '@tabler/icons-react';
import SnowflakeIcon from '../../assets/snowflake.png';

const Overview = () => {
    return (
        <div className="bg-gray-50">
            {/* Dataset Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-6">
                <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                        <IconDatabase size={32} className="text-blue-600" />
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                            <h1 className="text-2xl font-semibold text-gray-900">
                                PWW_SALESFORCE
                            </h1>
                        </div>

                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                                <div className="bg-gray-50 p-2 border border-gray-200 rounded-lg flex items-center justify-center w-8 h-8 shadow-sm">
                                    <img src={SnowflakeIcon} alt='icon' className="w-6 h-6 object-contain" />
                                </div>
                                <span>Snowflake</span>
                            </div>

                            <span className="text-gray-400">•</span>
                            <div className="flex items-center">
                                <span>5 columns</span>
                            </div>
                            <span className="text-gray-400">•</span>
                            <div className="flex items-center">
                                <span>2,181 rows</span>
                            </div>
                            <span className="text-gray-400">•</span>
                            <div className="flex items-center space-x-2">
                                <IconClock size={16} />
                                <span>Created at : 19-08-2025</span>
                            </div>
                            <span className="text-gray-400">•</span>
                            <div className="flex items-center space-x-1">
                                <IconUser size={16} />
                                <span>Owned by :</span>
                                <span>Arpan Vijay</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Overview Content */}
            <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Dataset Overview</h2>
                <p className="text-gray-600">Overview content will go here...</p>
            </div>
        </div>
    );
};

export default Overview;