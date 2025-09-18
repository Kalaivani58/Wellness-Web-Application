import React from 'react'
import MDSessionBuilder from './MDSessionBuilder/MDSessionBuilder'
import MDVisualScheduler from './MDVisualScheduler/MDVisualScheduler'
import BufferPolicySettings from './BufferPolicySettings/BufferPolicySettings'



const Admin = () => {
    return (
        <>
    <MDSessionBuilder/>
    <MDVisualScheduler/>
    <BufferPolicySettings/>
  
     </>
    )
}

export default Admin