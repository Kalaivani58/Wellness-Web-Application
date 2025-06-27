import { useState } from "react";
import { Box } from "@mui/material";
import { Settings, CalendarToday, People, Window } from "@mui/icons-material";
import CustomNavBar from "../../../../components/NavBar/CustomNavBar";
import CustomSidebar from "../../../../components/SideBar/CustomSideBar";
import "./AdminDashboard.scss";
import { ActiveContent } from "../../../../enums/ActiveContent";
import { Outlet, useNavigate, useLocation } from "react-router-dom";

interface AdminDashboardProps {
  initialActiveContent?: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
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
      label: "Dashboard",
      icon: <Window />,
      onClick: () => {setActiveContent(ActiveContent.ADMIN_DASHBOARD); navigate("dashboard")},
    },
    {
      label: "Member Management",
      icon: <CalendarToday />,
      onClick: () => setActiveContent(ActiveContent.MY_SCHEDULE),
      subItems: [
        {
          label: "Pre-Payment Management",
          onClick: () => navigate("pre-payment-management"),
        },
        {
          label: "Post-Payment Management",
          onClick: () => navigate("post-payment-management"),
        },
        {
          label: "Lost Leads Management",
          onClick: () => navigate("lost-leads"),
        },
      ],
    },
    {
      label: "Feedback",
      icon: <People />,
      onClick: () => {setActiveContent(ActiveContent.FEEDBACK);navigate("feedback")},
      //onClick: () =>  navigate("feedback"),
    },
    {
      label: "Settings",
      icon: <Settings />,
      onClick: () => {setActiveContent(ActiveContent.ADMIN_PREPAYMENT_SETTINGS); navigate("admin-settings")},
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
    <Box className="admin-dashboard">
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
            // defaultActiveItem={activeItemLabel}
          />
        </Box>

        <Box
          className="main"
          sx={{ width: isSideBarVisible ? "calc(100% - 20rem)" : "100%" }}
        >
          <Box className="container">
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboard;