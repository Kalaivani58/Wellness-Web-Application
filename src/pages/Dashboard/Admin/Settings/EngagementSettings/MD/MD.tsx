import React from 'react'
import MDSessionBuilder from './MDSessionBuilder/MDSessionBuilder'
import MDVisualScheduler from './MDVisualScheduler/MDVisualScheduler'
import BufferPolicySettings from './BufferPolicySettings/BufferPolicySettings'



const MD: React.FC = () => {
    return (
        <>
            <MDVisualScheduler />
            <MDSessionBuilder />

            <BufferPolicySettings />

        </>
    )
}

export default MD;