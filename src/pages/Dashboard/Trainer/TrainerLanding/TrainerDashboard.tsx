import { useState} from "react";
import { Box} from "@mui/material";
import { VideoLibrary, Settings, CalendarToday } from "@mui/icons-material";
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import "./TrainerDashboard.scss";
import { ActiveContent } from "../../../../enums/ActiveContent";
import { Outlet, useNavigate, useLocation } from "react-router-dom";

interface TrainerDashboardProps {
  initialActiveContent?: string;
}

const TrainerDashboard: React.FC<TrainerDashboardProps> = ({
  initialActiveContent = ActiveContent.VIEW_SCHEDULE,
}) => {
  const [isSideBarVisible, setIsSideBarVisible] = useState(false);
  const [activeContent, setActiveContent] = useState<ActiveContent>(
    initialActiveContent as ActiveContent
  );

  const navigate = useNavigate();
  const location = useLocation();

  const handleProfileClick = () => {
    console.log("Profile clicked"); //as part of testing, the value is logged.
  };


  const handleSidebarToggle = () => {
    setIsSideBarVisible(!isSideBarVisible);
  };


  const sidebarItems = [
    {
      label: "My Schedule",
      icon: <CalendarToday />,
      onClick: () => setActiveContent(ActiveContent.MY_SCHEDULE),
      subItems: [
        {
          label: "View Schedule",
          onClick: () => navigate("view-schedule"),
        },
        {
          label: "Create Session",
          onClick: () => navigate("create-session"),
        },
      ],
    },
    {
      label: "Resources",
      icon: <VideoLibrary />,
      onClick: () => setActiveContent(ActiveContent.RESOURCES),
      subItems: [
        {
          label: "Workout Library",
          onClick: () => navigate("workout-library"),
        },
        {
          label: "Workout Plan",
          onClick: () => navigate("workout-plans"),
        },
        {
          label: "Metrics",
          onClick: () => navigate("metrics"),
        },
      ],
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => setActiveContent(ActiveContent.SETTINGS),
    },
  ];

  const currentPath = location.pathname;

  const findActiveItemLabel = (
    items: typeof sidebarItems,
    currentPath: string
  ): string | undefined => {
    for (let item of items) {
      if (currentPath.includes(item.label.toLowerCase().replace(" ", "-"))) {
        return item.label;
      }
      if (item.subItems) {
        for (let subItem of item.subItems) {
          if (
            currentPath.includes(subItem.label.toLowerCase().replace(" ", "-"))
          ) {
            return subItem.label;
          }
        }
      }
    }
    return "";
  };

  const activeItemLabel = findActiveItemLabel(sidebarItems, currentPath);

  return (
    <Box className="trainer-dashboard">
      <CustomNavBar
        showSearchBar={false}
        onProfileClick={handleProfileClick}
        onSidebarToggle={handleSidebarToggle}
      />

      <Box className="content">
        <Box
          className={`sidebar-container ${isSideBarVisible ? "visible" : ""}`}
        >
          <CustomSidebar
            items={sidebarItems}
            isVisible={isSideBarVisible}
            defaultActiveItem={activeItemLabel}
          />
        </Box>

        <Box className="main">
          <Box className="container">
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TrainerDashboard;
