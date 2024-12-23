// import { useState } from "react";
// import { Box, Container, Typography } from "@mui/material";
// import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
// import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
// import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
// import "./TrainerDashboard.scss";

// const TrainerDashboard = () => {
//   const [isSideBarVisible, setIsSideBarVisible] = useState(false);

//   const handleSearch = (query: string) => {
//     console.log("Search query:", query);
//   };

//   const handleNotificationClick = () => {
//     console.log("Notification clicked");
//   };

//   const handleProfileClick = () => {
//     console.log("Profile clicked");
//   };

//   const handleSidebarToggle = () => {
//     setIsSideBarVisible(!isSideBarVisible);
//     console.log("Sidebar toggled");
//   };

//   const sidebarItems = [
//     {
//       label: "My Schedule",
//       icon: <CalendarToday />,
//       onClick: () => console.log("Dashboard clicked"),
//       subItems: [
//         {
//           label: "View Schedule",
//           onClick: () => console.log("Upcoming Sessions clicked"),
//         },
//         {
//           label: "Create class",
//           onClick: () => console.log("Completed Sessions clicked"),
//         },
//       ],
//     },
//     {
//       label: "Resources",
//       icon: <VideoLibrary />,
//       onClick: () => console.log("Training Sessions clicked"),
//       subItems: [
//         {
//           label: "Upcoming Sessions",
//           onClick: () => console.log("Upcoming Sessions clicked"),
//         },
//         {
//           label: "Completed Sessions",
//           onClick: () => console.log("Completed Sessions clicked"),
//         },
//       ],
//     },
//     {
//       label: "Settings",
//       icon: <Settings />,
//       onClick: () => console.log("Schedules clicked"),
//     },
//   ];

//   return (
//     <Box className="trainer-dashboard">
//       <CustomNavBar
//         showSearchBar={false}
//         onSearch={handleSearch}
//         onNotificationClick={handleNotificationClick}
//         onProfileClick={handleProfileClick}
//         onSidebarToggle={handleSidebarToggle}
//       />

//       <Box className="content">
//         <Box
//           className={`sidebar-container ${isSideBarVisible ? "visible" : ""}`}
//         >
//           <CustomSidebar items={sidebarItems} isVisible={isSideBarVisible} />
//         </Box>

//         <Box className="main">
//           <Container className="container">
//             <Typography variant="h4" gutterBottom>
//               Welcome to the Trainer Dashboard
//             </Typography>
//             <Typography variant="body1">
//               This is where you can manage your training sessions, view
//               schedules, and interact with your clients.
//             </Typography>
//           </Container>
//         </Box>
//       </Box>
//     </Box>
//   );
// };

// export default TrainerDashboard;


import { useState } from "react";
import { Box, Container, Typography } from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import CreateSession from "../CreateSession/CreateSession";
import "./TrainerDashboard.scss";

const TrainerDashboard = () => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const [activeContent, setActiveContent] = useState<string>("dashboard"); // State to track active content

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
      onClick: () => setActiveContent("schedule"),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => setActiveContent("view-schedule"),
        },
        {
          label: "Create Class",
          onClick: () => setActiveContent("create-class"), // Set activeContent to "create-class"
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => setActiveContent("resources"),
      subItems: [
        {
          label: "Upcoming Sessions",
          onClick: () => setActiveContent("upcoming-sessions"),
        },
        {
          label: "Completed Sessions",
          onClick: () => setActiveContent("completed-sessions"),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => setActiveContent("settings"),
    },
  ];

  // Render content based on activeContent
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
        onSearch={handleSearch}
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
