// import React from "react";
import React, { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday, Create } from "@mui/icons-material";
import CustomNavBar from "../../../components/NavBar/CustomNavBar"; // Import your Navbar component
import CustomSidebar from "../../../components/SideBar/CustomSideBar"; // Import your Sidebar component

const TrainerDashboard = () => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const handleSearch = (query: string) => {
    console.log("Search query:", query);
  };

  const handleNotificationClick = () => {
    console.log("Notification clicked");
  };

  const handleProfileClick = () => {
    console.log("Profile clicked");
  };

  const handleSidebarToggle = () => {
    setIsSideBarVisible(!isSideBarVisible);
    console.log("Sidebar toggled");
  };

  const sidebarItems = [
    {
      label: "My Schedule",
      icon: <CalendarToday />,
      onClick: () => console.log("Dashboard clicked"),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => console.log("Upcoming Sessions clicked"),
        },
        {
          label: "Create class",
          onClick: () => console.log("Completed Sessions clicked"),
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => console.log("Training Sessions clicked"),
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => console.log("Upcoming Sessions clicked"),
        },
        {
          label: "Completed Sessions",
          onClick: () => console.log("Completed Sessions clicked"),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => console.log("Schedules clicked"),
    },
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Navbar */}
      <CustomNavBar
        showSearchBar={false}
        onSearch={handleSearch}
        onNotificationClick={handleNotificationClick}
        onProfileClick={handleProfileClick}
        onSidebarToggle={handleSidebarToggle}
      />

      {/* Main Layout */}
      <Box sx={{ display: "flex", flex: 1 }}>
        {/* Sidebar */}

        <Box
          sx={{
            width: isSideBarVisible ? 250 : 0, // Dynamic width for transition
            overflow: "hidden", // Prevent content overflow during transition
            transition: "width 0.3s ease-in-out", // Smooth width adjustment
          }}
        >
          <CustomSidebar items={sidebarItems} isVisible={isSideBarVisible} />
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, padding: 3 }}>
          <Container maxWidth="md">
            <Typography variant="h4" align="center" gutterBottom>
              Welcome to the Trainer Dashboard
            </Typography>
            <Typography variant="body1" align="center">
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
