import React from 'react'

function MainLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className='pt-10'>{children}</div>
    )
}

export default MainLayout