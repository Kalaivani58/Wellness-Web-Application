import React, { useState, ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Collapse,
  IconButton,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Box,
} from "@mui/material";
import {
  ExpandLess,
  ExpandMore,
  Logout,
  People,
  Payment,
  Message,
  Settings,
  Window,
  PersonAdd,
  Store,
  Assignment,
} from "@mui/icons-material";
import { LocalOffer as LocalOfferIcon } from "@mui/icons-material";
import "./CustomSideBar.scss";
import { useNavigate } from "react-router-dom";
import * as API from "../../constants/api";
import CustomAlert from "../../components/Alert/CustomAlert";
import { apiPost } from "../../services/ApiServices";
import Cookies from "js-cookie";
import { useUserContext } from "../../context/UserContext";

type SubItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
};

type MainItem = {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  subItems?: SubItem[];
};

type SidebarProps = {
  items: MainItem[];
  isVisible: boolean;
  defaultActiveItem?: string;
};

const Sidebar: React.FC<SidebarProps> = ({
  items,
  isVisible,
  defaultActiveItem,
}) => {
  const location = useLocation();
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const { setIsAuthenticated, setHasLoggedOut } = useUserContext();
  const [activeItem, setActiveItem] = useState<string | null>(
    defaultActiveItem || null
  );
  const [activeSubItem, setActiveSubItem] = useState<string | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
 

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };
  const navigate = useNavigate();

  const handleToggle = (label: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const handleItemClick = (
    label: string,
    onClick: () => void,
    isSubItem: boolean = false
  ) => {
    if (isSubItem) {
      setActiveSubItem(label);
      setActiveItem(null);

      const parentItem = items.find(
        (item) =>
          item.subItems &&
          item.subItems.some((subItem) => subItem.label === label)
      );
      if (parentItem) {
        setOpenItems((prev) => ({
          ...prev,
          [parentItem.label]: true,
        }));
      }
    } else {
      setActiveItem(label);
      setActiveSubItem(null);
    }
    onClick();
  };

  const handleLogout = () => {
    setOpenLogoutDialog(true);
  };

  useEffect(() => {
    const p = location.pathname;

    if (p.includes("/admin-dashboard/admin-settings")) {
      setActiveItem("Settings");
    } else if (p.includes("/admin-dashboard/pre-payment-management")) {
      setActiveSubItem("Pre-Payment Members");
      setOpenItems((prev) => ({ ...prev, Members: true }));
    } else if (p.includes("/admin-dashboard/post-payment-management")) {
      setActiveSubItem("Post-Payment Members");
      setOpenItems((prev) => ({ ...prev, Members: true }));
    } else if (p.includes("/admin-dashboard/lost-leads")) {
      setActiveSubItem("Lost Leads");
      setOpenItems((prev) => ({ ...prev, Members: true }));
    } else if (p.includes("/admin-dashboard/vendor-management")) {
      setActiveItem("Vendor Management");
    } else if (p.includes("/admin-dashboard/inventory")) {
      setActiveItem("Inventory Management");
    } else if (p.includes("/admin-dashboard/feedback")) {
      setActiveItem("Feedback");
    } else if (p.includes("/admin-dashboard/offers")) {
      setActiveItem("Offers Management");
    } else if (p.includes("/admin-dashboard/tasks")) {
      setActiveItem("Tasks Management");
    } else if (p.includes("/admin-dashboard/booking-class")) {
      setActiveItem("Booking Class");
    } else if (p.includes("/admin-dashboard/survey")) {
      setActiveItem("Survey Management");
    } else if (p.includes("/admin-dashboard/remainder")) {
      setActiveItem("Remainder Management");
    } else if (p.includes("/admin-dashboard/wallet")) {
      setActiveItem("Wallet Management");
    } else if (p.includes("/admin-dashboard/Engagement-Management")) {
      setActiveItem("Engagement Management");
    } else if (p.includes("/admin-dashboard/orders")) {
      setActiveItem("Orders");
    } else if (p.includes("/admin-dashboard/dashboard")) {
      setActiveItem("Dashboard");
    } else {
      setActiveItem(null);
      setActiveSubItem(null);
    }
  }, [location.pathname]);

  const handleConfirmLogout = () => {
    apiPost(API.LOGOUT_API, {})
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Logout successful", "success");
          ["access_token", "user_role"].forEach((cookie) =>
            Cookies.remove(cookie, { path: "/" })
          );
          setIsAuthenticated(false);
          setHasLoggedOut(false);
          navigate("/login");
        } else {
          throw new Error(
            data.status.message || "Unexpected error occurred during logout"
          );
        }
      })
      .catch(() => {
        showAlert("Logout failed. Please try again.", "error");
      })
      .finally(() => {
        setOpenLogoutDialog(false);
      });
  };

  const handleCancelLogout = () => {
    setOpenLogoutDialog(false);
  };

  const getIconForMenuItem = (label: string) => {
    switch (label.toLowerCase()) {
      case "dashboard":
        return <Window />;
      case "members":
        return <PersonAdd />;

      case "pre-payment members":
        return <Payment />;
      case "post-payment members":
        return <Payment />;
      case "lost leads":
        return <People />;
      case "vendor management":
        return <Store />;
      case "remainder management":
        return <Store />;
      case "inventory management":
        return <Store />;
      case "message":
        return <Message />;
      case "settings":
        return <Settings />;
      case "feedback":
        return <People />;
      case "tasks management":
        return <Assignment />;
      case "reminder management":
        return <LocalOfferIcon />;
      case "survey management":
        return <LocalOfferIcon />;
      case "offers management":
        return <LocalOfferIcon />;
      case "Engagement Management":
        return <LocalOfferIcon />;
      case "wallet":
        return <LocalOfferIcon />;
      case "Booking Class":
        return <LocalOfferIcon />;
         case "Orders":
        return <LocalOfferIcon />;

      default:
        return null;
    }
  };

  const hasActiveSubmenu = (item: MainItem): boolean => {
    return !!(
      item.subItems &&
      activeSubItem &&
      item.subItems.some((subItem) => subItem.label === activeSubItem)
    );
  };

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className={`sidebar ${isVisible ? "visible" : "hidden"}`}>
        <Box className="search-container"></Box>

        <Typography variant="subtitle2" className="menu-category">
          MAIN MENU
        </Typography>

        <List className="menu-list">
          {items.map((item) => {
            const isParentOfActiveSubmenu = hasActiveSubmenu(item);

            return (
              <Box key={item.label}>
                <ListItem
                  component={Box}
                  onClick={(e) => {
                    if (item.subItems) {
                      handleToggle(item.label);
                      e.stopPropagation();
                    } else if (item.onClick) {
                      handleItemClick(item.label, item.onClick);
                    }
                  }}
                  className={`menu-item ${
                    activeItem === item.label
                      ? "active"
                      : isParentOfActiveSubmenu
                      ? "has-active-submenu"
                      : ""
                  }`}
                >
                  <ListItemIcon className="menu-item-icon">
                    {item.icon || getIconForMenuItem(item.label)}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    className="menu-item-text"
                  />
                  {item.subItems && (
                    <IconButton
                      edge="end"
                      onClick={(e) => {
                        handleToggle(item.label);
                        e.stopPropagation();
                      }}
                      className="menu-item-toggle"
                    >
                      {openItems[item.label] ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  )}
                </ListItem>
                {item.subItems && (
                  <Collapse
                    in={openItems[item.label]}
                    timeout="auto"
                    unmountOnExit
                  >
                    <List component={Box} className="submenu-item-list">
                      {item.subItems.map((subItem) => (
                        <ListItem
                          component={Box}
                          key={subItem.label}
                          onClick={() =>
                            handleItemClick(
                              subItem.label,
                              subItem.onClick,
                              true
                            )
                          }
                          className={`submenu-item ${
                            activeSubItem === subItem.label ? "active" : ""
                          }`}
                        >
                          <Box className="submenu-indicator" />
                          <ListItemText
                            primary={subItem.label}
                            className="submenu-item-text"
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Collapse>
                )}
              </Box>
            );
          })}
        </List>

        <Button
          variant="text"
          onClick={handleLogout}
          className="logout-button"
          startIcon={<Logout />}
        >
          Logout
        </Button>
      </Box>

      <Dialog
        open={openLogoutDialog}
        onClose={handleCancelLogout}
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
        className="custom-dialog"
      >
        <DialogTitle id="logout-dialog-title">{"Logout"}</DialogTitle>
        <DialogContent>
          Are you sure you want to logout of the account?
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelLogout}
            color="primary"
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmLogout}
            sx={{ backgroundColor: "#dc362e" }}
            variant="contained"
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Sidebar;
