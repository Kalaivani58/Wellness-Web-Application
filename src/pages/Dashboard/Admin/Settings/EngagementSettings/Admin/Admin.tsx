import React from 'react'
import SessionSettingsBuilder from './SessionSettingsBuilder/SessionSettingsBuilder'
import VisualScheduler from './VisualScheduler/VisualScheduler'

const Admin: React.FC = () => {
    return (
        <>
            <VisualScheduler />
            <SessionSettingsBuilder />

        </>
    )
}

export default Admin