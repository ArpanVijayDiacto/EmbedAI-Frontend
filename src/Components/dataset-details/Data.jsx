// 

// Data.jsx
import * as React from 'react';
import { Box } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

const rows = [
    { id: 1, first_name: 'Zabrina', last_name: 'Edes', email: 'zedes0@friendfeed.com', gender: 'Female', car: 'MX-5', car_company: 'Mazda', price: '$3.86' },
    { id: 2, first_name: 'Aron', last_name: 'Rossant', email: 'arossant1@cbslocal.com', gender: 'Male', car: 'GS', car_company: 'Lexus', price: '$8.19' },
    { id: 3, first_name: 'Elli', last_name: 'Deners', email: 'edeners2@who.int', gender: 'Female', car: 'Aurora', car_company: 'Oldsmobile', price: '$1.17' },
    { id: 4, first_name: 'Pam', last_name: 'Cockshtt', email: 'pcockshtt3@yellowpages.com', gender: 'Agender', car: 'B-Series', car_company: 'Mazda', price: '$6.83' },
    { id: 5, first_name: 'Ania', last_name: 'Adolfsen', email: 'aadolfsen4@hexun.com', gender: 'Female', car: 'Montero', car_company: 'Mitsubishi', price: '$2.46' },
    { id: 6, first_name: 'Jesus', last_name: 'Siebart', email: 'jsiebart5@4shared.com', gender: 'Male', car: 'Continental', car_company: 'Lincoln', price: '$1.48' },
    { id: 7, first_name: 'Libbi', last_name: 'Clemoes', email: 'lclemoes6@desdev.cn', gender: 'Female', car: 'Escalade EXT', car_company: 'Cadillac', price: '$0.33' },
    { id: 8, first_name: 'Tilda', last_name: 'Caneo', email: 'tcaneo7@go.com', gender: 'Female', car: 'Element', car_company: 'Honda', price: '$4.69' },
    { id: 9, first_name: 'Fulton', last_name: 'Pitherick', email: 'fpitherick8@360.cn', gender: 'Male', car: 'Villager', car_company: 'Mercury', price: '$0.81' },
    { id: 10, first_name: 'Sebastian', last_name: 'Grinyov', email: 'sgrinyov9@google.ca', gender: 'Male', car: 'Grand Marquis', car_company: 'Mercury', price: '$7.17' },
    { id: 11, first_name: 'Miranda', last_name: 'Thompson', email: 'mthompson10@instagram.com', gender: 'Female', car: 'Camry', car_company: 'Toyota', price: '$5.42' },
    { id: 12, first_name: 'Derek', last_name: 'Wilson', email: 'dwilson11@twitter.com', gender: 'Male', car: 'Focus', car_company: 'Ford', price: '$3.75' },
    { id: 13, first_name: 'Sarah', last_name: 'Martinez', email: 'smartinez12@facebook.com', gender: 'Female', car: 'Accord', car_company: 'Honda', price: '$4.89' },
    { id: 14, first_name: 'Michael', last_name: 'Davis', email: 'mdavis13@linkedin.com', gender: 'Male', car: 'Civic', car_company: 'Honda', price: '$6.23' },
    { id: 15, first_name: 'Jessica', last_name: 'Brown', email: 'jbrown14@youtube.com', gender: 'Female', car: 'Altima', car_company: 'Nissan', price: '$2.17' },
    { id: 16, first_name: 'Robert', last_name: 'Johnson', email: 'rjohnson15@amazon.com', gender: 'Male', car: 'Sentra', car_company: 'Nissan', price: '$7.91' },
    { id: 17, first_name: 'Emily', last_name: 'Garcia', email: 'egarcia16@apple.com', gender: 'Female', car: 'Mustang', car_company: 'Ford', price: '$9.34' },
    { id: 18, first_name: 'David', last_name: 'Miller', email: 'dmiller17@microsoft.com', gender: 'Male', car: 'Corolla', car_company: 'Toyota', price: '$3.58' },
    { id: 19, first_name: 'Ashley', last_name: 'Rodriguez', email: 'arodriguez18@netflix.com', gender: 'Female', car: 'Prius', car_company: 'Toyota', price: '$5.67' },
    { id: 20, first_name: 'James', last_name: 'Anderson', email: 'janderson19@spotify.com', gender: 'Male', car: 'Malibu', car_company: 'Chevrolet', price: '$4.12' },
    { id: 21, first_name: 'Amanda', last_name: 'Taylor', email: 'ataylor20@reddit.com', gender: 'Female', car: 'Impala', car_company: 'Chevrolet', price: '$6.78' },
    { id: 22, first_name: 'Daniel', last_name: 'Thomas', email: 'dthomas21@pinterest.com', gender: 'Male', car: 'Cruze', car_company: 'Chevrolet', price: '$2.95' },
    { id: 23, first_name: 'Michelle', last_name: 'Jackson', email: 'mjackson22@tumblr.com', gender: 'Female', car: 'Elantra', car_company: 'Hyundai', price: '$8.46' },
    { id: 24, first_name: 'Kevin', last_name: 'White', email: 'kwhite23@snapchat.com', gender: 'Male', car: 'Sonata', car_company: 'Hyundai', price: '$5.21' },
    { id: 25, first_name: 'Lisa', last_name: 'Harris', email: 'lharris24@tiktok.com', gender: 'Female', car: 'Santa Fe', car_company: 'Hyundai', price: '$7.83' },
];

const columns = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'first_name', headerName: 'First Name', flex: 1, minWidth: 140 },
    { field: 'last_name', headerName: 'Last Name', flex: 1, minWidth: 140 },
    { field: 'email', headerName: 'Email', flex: 1.5, minWidth: 220 },
    { field: 'gender', headerName: 'Gender', width: 120 },
    { field: 'car', headerName: 'Car', flex: 1, minWidth: 120 },
    { field: 'car_company', headerName: 'Car Company', flex: 1, minWidth: 150 },
    { field: 'price', headerName: 'Price', width: 120 },
];

export default function Data() {
    return (
        <div className="min-h-screen flex flex-col bg-white">
            {/* DataGrid Container with Fixed Height */}
            <div className="flex-1 p-2 flex flex-col">
                <Box
                    sx={{
                        height: 'calc(100vh - 85px)', // Adjust based on your header height
                        width: '100%',
                        minHeight: '400px', // Minimum height to ensure usability
                        '& .MuiDataGrid-root': {
                            border: '1px solid #d1d5d6',
                            borderRadius: '8px',
                            height: '100%',
                        },
                        '& .MuiDataGrid-main': {
                            height: '100%',
                            overflow: 'hidden',
                        },
                        '& .MuiDataGrid-virtualScroller': {
                            height: '100%',
                            overflowX: 'auto',
                            overflowY: 'auto',
                        },
                        '& .MuiDataGrid-columnHeaders': {
                            backgroundColor: '#f9fafb',
                            color: 'black',
                            fontWeight: 'bold',
                            fontSize: '14px',
                            '& .MuiDataGrid-columnHeaderTitle': {
                                fontWeight: 'bold',
                            },
                        },
                        '& .MuiDataGrid-columnHeader:focus': {
                            outline: 'none',
                        },
                        '& .MuiDataGrid-columnHeader:focus-within': {
                            outline: 'none',
                        },
                        '& .MuiDataGrid-cell:focus': {
                            outline: 'none',
                        },
                        '& .MuiDataGrid-row:hover': {
                            backgroundColor: '#f9fafb',
                        },
                        '& .MuiDataGrid-footerContainer': {
                            borderTop: '1px solid #e5e7eb',
                            backgroundColor: '#f9fafb',
                        },
                    }}
                >
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        disableRowSelectionOnClick
                        pageSizeOptions={[10, 25, 50, 100]}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 25, page: 0 } },
                            sorting: { sortModel: [{ field: 'id', sort: 'asc' }] },
                        }}
                        rowHeight={40}
                        columnHeaderHeight={48}
                        sx={{
                            height: '100%',
                            width: '100%',
                        }}
                    />
                </Box>
            </div>
        </div>
    );
}