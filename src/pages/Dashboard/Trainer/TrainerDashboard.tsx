import { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../components/SideBar/CustomSideBar";
import "./TrainerDashboard.scss";

const TrainerDashboard = () => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);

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
      onClick: () => console.log("Dashboard clicked"), //this is used as testing . Functions will be created in upcoming module.
      subItems: [
        {
          label: "View Schedule",
          onClick: () => console.log("Upcoming Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
        },
        {
          label: "Create Class/Session",
          onClick: () => console.log("Create Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => console.log("Training Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => console.log("Upcoming Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
        },
        {
          label: "Completed Sessions",
          onClick: () => console.log("Completed Sessions clicked"), //this is used as testing . Functions will be created in upcoming module.
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => console.log("Settings clicked"), //this is used as testing . Functions will be created in upcoming module.
    },
  ];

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
          <Container className="container">
            <Typography variant="h4" gutterBottom>
              Welcome to the Trainer Dashboard
            </Typography>
            <Typography variant="body1">
              This is where you can manage your training sessions, view
              schedules, and interact with your clients.
            </Typography>
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainerDashboard;
