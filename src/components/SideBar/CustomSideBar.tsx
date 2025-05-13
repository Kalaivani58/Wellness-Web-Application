import React, { useState, ReactNode, useEffect } from "react";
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

  const handleItemClick = (label: string, onClick: () => void, isSubItem: boolean = false) => {
    if (isSubItem) {
      // When a submenu item is clicked, activate both the submenu item and its parent
      setActiveSubItem(label);
      // Find the parent item and set it as active
      const parentItem = items.find(item => 
        item.subItems && item.subItems.some(subItem => subItem.label === label)
      );
      if (parentItem) {
        setActiveItem(parentItem.label);
        // Ensure the parent menu is expanded
        setOpenItems(prev => ({
          ...prev,
          [parentItem.label]: true
        }));
      }
    } else {
      // For main menu items without submenus
      setActiveItem(label);
      setActiveSubItem(null);
    }
    onClick();
  };

  const handleLogout = () => {
    setOpenLogoutDialog(true);
  };

  useEffect(() => {
    setActiveItem(defaultActiveItem || null);
  }, [defaultActiveItem]);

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

  // Helper function to get the appropriate icon for menu items
  const getIconForMenuItem = (label: string) => {
    switch (label.toLowerCase()) {
      case "dashboard":
        return <Dashboard />;
      case "member management":
        return <People />;
      case "pre-payment management":
        return <Payment />;
      case "message":
        return <Message />;
      case "settings":
        return <Settings />;
      default:
        return null;
    }
  };

  return (
    <div>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <div className={`sidebar ${isVisible ? "visible" : "hidden"}`}>
        <Box className="sidebar-header">
          <Typography variant="h6" className="business-name">
            SS BUSINESS ENTITY
          </Typography>
        </Box>

        <div className="search-container">
          <TextField
            fullWidth
            placeholder="Search"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
              className: "search-input",
            }}
          />
        </div>

        <Typography variant="subtitle2" className="menu-category">
          MAIN MENU
        </Typography>

        <List className="menu-list">
          {items.map((item) => (
            <div key={item.label}>
              <ListItem
                component="div"
                onClick={(e) => {
                  if (item.subItems) {
                    handleToggle(item.label);
                    e.stopPropagation();
                  } else if (item.onClick) {
                    handleItemClick(item.label, item.onClick);
                  }
                }}
                className={`menu-item ${
                  (activeItem === item.label || 
                   (item.subItems && item.subItems.some(subItem => subItem.label === activeSubItem))) 
                  ? "active" : ""
                }`}
              >
                <ListItemIcon className="menu-item-icon">
                  {item.icon || getIconForMenuItem(item.label)}
                </ListItemIcon>
                <ListItemText primary={item.label} className="menu-item-text" />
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
                  <List component="div" className="submenu-item-list">
                    {item.subItems.map((subItem) => (
                      <ListItem
                        component="div"
                        key={subItem.label}
                        onClick={() =>
                          handleItemClick(subItem.label, subItem.onClick, true)
                        }
                        className={`submenu-item ${
                          activeSubItem === subItem.label ? "active" : ""
                        }`}
                      >
                        <div className="submenu-indicator"></div>
                        <ListItemText
                          primary={subItem.label}
                          className="submenu-item-text"
                        />
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              )}
            </div>
          ))}
        </List>

        <Button
          variant="text"
          onClick={handleLogout}
          className="logout-button"
          startIcon={<Logout />}
        >
          Logout
        </Button>
      </div>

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
            sx={{backgroundColor:"#dc362e"}}
            variant="contained"
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Sidebar;