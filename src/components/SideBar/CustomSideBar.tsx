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
  TextField,
  InputAdornment,
  Typography,
  Box,
} from "@mui/material";
import {
  ExpandLess,
  ExpandMore,
  Logout,
  Search,
  Dashboard,
  People,
  Payment,
  Message,
  Settings,
  Window,
  PersonAdd,
} from "@mui/icons-material";
import "./CustomSidebar.scss";
import { useNavigate } from "react-router-dom";
import * as API from "../../constants/Api";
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
  const [searchTerm, setSearchTerm] = useState("");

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

    // Order is critical: check for the most specific paths first.
    if (p.includes("/admin-dashboard/admin-settings")) {
      setActiveItem("Settings");
      setActiveSubItem(null);
    } else if (p.includes("/admin-dashboard/pre-payment-management")) {
      setActiveItem(null);
      setActiveSubItem("Pre-Payment Management");
      setOpenItems((prev) => ({ ...prev, "Member Management": true }));
    } else if (p.includes("/admin-dashboard/post-payment-management")) {
      setActiveItem(null);
      setActiveSubItem("Post-Payment Management");
      setOpenItems((prev) => ({ ...prev, "Member Management": true }));
    } else if (p.includes("/admin-dashboard/lost-leads")) {
      setActiveItem(null);
      setActiveSubItem("Lost Leads Management");
      setOpenItems((prev) => ({ ...prev, "Member Management": true }));
    } else if (p.includes("/admin-dashboard/feedback")) {
      setActiveItem("Feedback");
      setActiveSubItem(null);
    } 
    // The general dashboard check must come last.
    else if (p.includes("/admin-dashboard")) {
      setActiveItem("Dashboard");
      setActiveSubItem(null);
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
      case "member management":
        return <PersonAdd />;
      case "pre-payment management":
        return <Payment />;
      case "post-payment management":
        return <Payment />;
      case "message":
        return <Message />;
      case "settings":
        return <Settings />;
      case "feedback":
        return <People />;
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
        <Box className="search-container">
          <TextField
            fullWidth
            placeholder="Search"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
                className: "search-input",
              },
            }}
          />
        </Box>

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
                  className={`menu-item ${activeItem === item.label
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
                          className={`submenu-item ${activeSubItem === subItem.label ? "active" : ""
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