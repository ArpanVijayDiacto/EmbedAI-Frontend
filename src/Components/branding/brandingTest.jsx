
// // Branding.js
import { React, useState, useEffect } from 'react';
import { baseURL } from '../../constants';
import axios from 'axios';
import jwt_decode from "jwt-decode";

const Branding = ({ colorPalette, onSave }) => {

    const colorOptions = [
        'slate',
        'red',
        'orange',
        'amber',
        'yellow',
        'lime',
        'green',
        'emerald',
        'teal',
        'cyan',
        'sky',
        'blue', // Default color
        'indigo',
        'violet',
        'purple',
        'fuchsia',
        'pink',
        'rose',
    ];

    const [selectedColors, setSelectedColors] = useState(colorPalette || colorOptions[10]); // Default to 'blue' if no colorPalette is provided
    const [backgroundColor, setBackgroundColor] = useState(selectedColors);

    useEffect(() => {
        // Extract org_id from localStorage
        const token = localStorage.getItem("auth");
        const decoded = jwt_decode(token);
        const org_id = decoded.organisationId;;

        // Fetch the saved color theme when the component mounts
        axios
            .get(`${baseURL}/getColorTheme/${org_id}`)
            .then(function (response) {
                const savedTheme = response.data.colorTheme;
                setSelectedColors(savedTheme);
                setBackgroundColor(savedTheme); // Apply the saved theme
            })
            .catch(function (error) {
                // console.log("Error fetching saved theme:", error);
                // Default color will be applied if fetching fails
            });
    }, []);

    const handleColorSelect = (color) => {
        setSelectedColors(color);
        setBackgroundColor(color); // Immediately apply the selected color
    };

    function saveColorTheme() {
        const token = localStorage.getItem("auth");
        const decoded = jwt_decode(token);
        const org_id = decoded.organisationId;

        const themeData = {
            org_id: org_id,
            colors: selectedColors,
        };

        axios
            .post(`${baseURL}/saveColorTheme`, themeData)
            .then(function (response) {
                // console.log("Theme saved successfully:", response.data);
                alert('Theme saved and applied successfully!');
                setBackgroundColor(selectedColors); // Apply the new theme after saving
            })
            .catch(function (error) {
                // console.log("Error saving theme:", error);
                alert('Failed to save theme.');
            });
    }

    return (
        <div style={{ backgroundColor: backgroundColor, padding: '20px' }}>
            <h3>Select a Color Theme</h3>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                {colorOptions.map((color) => (
                    <div
                        key={color}
                        style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: color,
                            border: selectedColors === color ? '3px solid black' : '1px solid gray',
                            cursor: 'pointer'
                        }}
                        onClick={() => handleColorSelect(color)}
                    />
                ))}
            </div>

            <button onClick={saveColorTheme}>
                Save and Apply
            </button>
        </div>
    );
};

export default Branding;
