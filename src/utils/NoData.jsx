import React from "react";
import NoDataImage from '../assets/NoData.png';

const NoData = ({ message = "No data available" }) => {
    return (
        <div
            className="flex flex-col items-center justify-center overflow-hidden overflow-y-hidden overflow-x-hidden"
            style={{ height: 'calc(80vh - 3rem)' }}
            role="status"
            aria-label="No data"
        >
            <img
                src={NoDataImage}
                alt="No data"
                className="w-32 h-32 2xl:w-40 2xl:h-40 object-contain"
            />
            <span className="mt-4 text-base font-medium text-gray-600">
               No {message} found
            </span>
        </div>
    );
};

export default NoData;