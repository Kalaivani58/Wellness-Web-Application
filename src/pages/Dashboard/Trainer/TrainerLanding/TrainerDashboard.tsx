import { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import CreateSession from "../CreateSession/CreateSession";
import "./TrainerDashboard.scss";

const TrainerDashboard = () => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const [activeContent, setActiveContent] = useState<string>("dashboard"); 

  const handleNotificationClick = () => {
    console.log("Notification clicked"); //this is used as testing . Functions will be created in upcoming module.
  };

  const handleProfileClick = () => {
    console.log("Profile clicked"); //this is used as testing . Functions will be created in upcoming module.
  };

  const handleSidebarToggle = () => {
    setIsSideBarVisible(!isSideBarVisible);
  };

  const sidebarItems = [
    {
      label: "My Schedule",
      icon: <CalendarToday />,
<<<<<<< HEAD:src/pages/Dashboard/Trainer/TrainerLanding/TrainerDashboard.tsx
      onClick: () => setActiveContent("schedule"),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => setActiveContent("view-schedule"),
        },
        {
          label: "Create Session",
          onClick: () => setActiveContent("create-class"),
=======
      onClick: () => console.log("Dashboard clicked"), //this is used as testing . Functions will be created in upcoming module.
      subItems: [
        {
          label: "View Schedule",
          onClick: () => console.log("Upcoming Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
        },
        {
          label: "Create Class/Session",
          onClick: () => console.log("Create Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
>>>>>>> a525fdbaa914a63b12f86c51ffd653a046fdeb2f:src/pages/Dashboard/Trainer/TrainerDashboard.tsx
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
<<<<<<< HEAD:src/pages/Dashboard/Trainer/TrainerLanding/TrainerDashboard.tsx
      onClick: () => setActiveContent("resources"),
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => setActiveContent("upcoming-sessions"),
        },
        {
          label: "Completed Sessions",
          onClick: () => setActiveContent("completed-sessions"),
=======
      onClick: () => console.log("Training Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => console.log("Upcoming Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
        },
        {
          label: "Completed Sessions",
          onClick: () => console.log("Completed Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
>>>>>>> a525fdbaa914a63b12f86c51ffd653a046fdeb2f:src/pages/Dashboard/Trainer/TrainerDashboard.tsx
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
<<<<<<< HEAD:src/pages/Dashboard/Trainer/TrainerLanding/TrainerDashboard.tsx
      onClick: () => setActiveContent("settings"),
=======
      onClick: () => console.log("Settings clicked"), //this is used as testing . Functions will be created in upcoming module.
>>>>>>> a525fdbaa914a63b12f86c51ffd653a046fdeb2f:src/pages/Dashboard/Trainer/TrainerDashboard.tsx
    },
  ];


  const renderContent = () => {
    switch (activeContent) {
      case "dashboard":
        return (
          <>
            <Typography variant="h4" gutterBottom>
              Welcome to the Trainer Dashboard
            </Typography>
            <Typography variant="body1">
              This is where you can manage your training sessions, view schedules, and interact with your clients.
            </Typography>
          </>
        );
      case "create-class":
        return <CreateSession />; 
      case "view-schedule":
        return (
          <>
            <Typography variant="h4" gutterBottom>
              View Schedule
            </Typography>
            <Typography variant="body1">Here is your schedule for the week.</Typography>
          </>
        );

      default:
        return (
          <Typography variant="body1">
            Select an option from the sidebar to get started.
          </Typography>
        );
    }
  };

  return (
    <Box className="trainer-dashboard">
      <CustomNavBar
        showSearchBar={false}
        onNotificationClick={handleNotificationClick}
        onProfileClick={handleProfileClick}
        onSidebarToggle={handleSidebarToggle}
      />

      <Box className="content">
        <Box
          className={`sidebar-container ${isSideBarVisible ? "visible" : ""}`}
        >
          <CustomSidebar items={sidebarItems} isVisible={isSideBarVisible} />
        </Box>

        <Box className="main">
          <Container className="container">{renderContent()}</Container>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainerDashboard;
