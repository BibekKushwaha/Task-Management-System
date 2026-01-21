import React from 'react';

const Navbar = () => {
    return (
        <div className='flex justify-between items-center p-4 bg-gray-800 text-white'>
            <h1>Task Management System</h1>
            <button className='bg-blue-500 text-white px-4 py-2 rounded '>Login</button>
        </div>
    )
}

export default Navbar;