// import React, { useState, ReactNode } from "react";
// import {
//   List,
//   ListItem,
//   ListItemText,
//   ListItemIcon,
//   Collapse,
//   IconButton,
// } from "@mui/material";
// import { ExpandLess, ExpandMore } from "@mui/icons-material";
// import { ThemeProvider, createTheme } from "@mui/material/styles";
// import "./CustomSidebar.scss";
// import theme from "../../Theme";

// type SubItem = {
//   label: string;
//   onClick: () => void;
//   icon?: ReactNode;
// };

// type MainItem = {
//   label: string;
//   onClick: () => void;
//   icon?: ReactNode;
//   subItems?: SubItem[];
// };

// type SidebarProps = {
//   items: MainItem[];
//   isVisible: boolean;
// };

// const paletteTheme = createTheme({
//   palette: theme.palette, // Use the palette from the imported theme
// });

// const Sidebar: React.FC<SidebarProps> = ({ items, isVisible }) => {
//   const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});

//   const handleToggle = (label: string) => {
//     setOpenItems((prev) => ({
//       ...prev,
//       [label]: !prev[label],
//     }));
//   };

//   return (
//     <ThemeProvider theme={paletteTheme}>
//       <div className={`sidebar ${isVisible ? "visible" : ""}`}>
//         <List>
//           {items.map((item) => (
//             <div key={item.label}>
//               <ListItem
//                 component="button"
//                 onClick={item.onClick}
//                 className="main-item"
//                 sx={{paddingTop:"0.25rem",paddingBottom:"0.25rem"}}
//               >
//                 {item.icon && (
//                   <ListItemIcon className="main-item-icon">
//                     {React.cloneElement(item.icon as React.ReactElement, { sx: { width: "0.8em" } })}
//                   </ListItemIcon>
//                 )}
//                 <ListItemText primary={item.label} className="main-item-text" />
//                 {item.subItems && (
//                   <IconButton
//                     edge="end"
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handleToggle(item.label);
//                     }}
//                     className="main-item-toggle"
//                   >
//                     {openItems[item.label] ? <ExpandLess /> : <ExpandMore />}
//                   </IconButton>
//                 )}
//               </ListItem>
//               {item.subItems && (
//                 <Collapse
//                   in={openItems[item.label]}
//                   timeout="auto"
//                   unmountOnExit
//                 >
//                   <List component="div" className="subitem-list">
//                     {item.subItems.map((subItem) => (
//                       <ListItem
//                         component="button"
//                         key={subItem.label}
//                         onClick={subItem.onClick}
//                         className="subitem"
//                         sx={{paddingLeft:"3rem", paddingTop:"0.25rem",paddingBottom:"0.25rem"}}
//                       >
//                         {subItem.icon && (
//                           <ListItemIcon className="subitem-icon">
//                             {subItem.icon}
//                           </ListItemIcon>
//                         )}
//                         <ListItemText
//                           primary={subItem.label}
//                           className="subitem-text"
//                         />
//                       </ListItem>
//                     ))}
//                   </List>
//                 </Collapse>
//               )}
//             </div>
//           ))}
//         </List>
//       </div>
//     </ThemeProvider>
//   );
// };

// export default Sidebar;


import React, { useState, ReactNode } from "react";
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
} from "@mui/material";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "./CustomSidebar.scss";
import theme from "../../Theme";
import { useNavigate } from "react-router-dom"; // Assuming you're using React Router for navigation

type SubItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
};

type MainItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  subItems?: SubItem[];
};

type SidebarProps = {
  items: MainItem[];
  isVisible: boolean;
};

const paletteTheme = createTheme({
  palette: theme.palette, // Use the palette from the imported theme
});

const Sidebar: React.FC<SidebarProps> = ({ items, isVisible }) => {
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({});
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false); // State to control the logout confirmation dialog
  const navigate = useNavigate(); // React Router navigation

  const handleToggle = (label: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const handleLogout = () => {
    // Open the logout confirmation dialog
    setOpenLogoutDialog(true);
  };

  const handleConfirmLogout = () => {
    // Clear the cookies or any stored data (example: document.cookie or using a library like js-cookie)
    document.cookie = "user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/"; // Example for clearing cookies

    // Redirect to login page
    navigate("/login"); // Assuming the login page route is "/login"

    // Close the dialog after logout
    setOpenLogoutDialog(false);
  };

  const handleCancelLogout = () => {
    // Close the dialog without logging out
    setOpenLogoutDialog(false);
  };

  return (
    <ThemeProvider theme={paletteTheme}>
      <div className={`sidebar ${isVisible ? "visible" : ""}`}>
        <List>
          {items.map((item) => (
            <div key={item.label}>
              <ListItem
                component="button"
                onClick={item.onClick}
                className="main-item"
                sx={{ paddingTop: "0.25rem", paddingBottom: "0.25rem" }}
              >
                {item.icon && (
                  <ListItemIcon className="main-item-icon">
                    {React.cloneElement(item.icon as React.ReactElement, { sx: { width: "0.8em" } })}
                  </ListItemIcon>
                )}
                <ListItemText primary={item.label} className="main-item-text" />
                {item.subItems && (
                  <IconButton
                    edge="end"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(item.label);
                    }}
                    className="main-item-toggle"
                  >
                    {openItems[item.label] ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                )}
              </ListItem>
              {item.subItems && (
                <Collapse in={openItems[item.label]} timeout="auto" unmountOnExit>
                  <List component="div" className="subitem-list">
                    {item.subItems.map((subItem) => (
                      <ListItem
                        component="button"
                        key={subItem.label}
                        onClick={subItem.onClick}
                        className="subitem"
                        sx={{
                          paddingLeft: "3rem",
                          paddingTop: "0.25rem",
                          paddingBottom: "0.25rem",
                        }}
                      >
                        {subItem.icon && (
                          <ListItemIcon className="subitem-icon">
                            {subItem.icon}
                          </ListItemIcon>
                        )}
                        <ListItemText primary={subItem.label} className="subitem-text" />
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              )}
            </div>
          ))}
        </List>

        {/* Logout Button at the bottom */}
        <Button
          variant="outlined"
          color="secondary"
          onClick={handleLogout}
          sx={{ marginTop: "auto", width: "100%", padding: "0.75rem 0", marginBottom: "1rem" }}
        >
          Logout
        </Button>
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={openLogoutDialog}
        onClose={handleCancelLogout}
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
      >
        <DialogTitle id="logout-dialog-title">{"Confirm Logout"}</DialogTitle>
        <DialogContent>
          Are you sure you want to logout?
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelLogout} color="primary">
            Cancel
          </Button>
          <Button onClick={handleConfirmLogout} color="secondary">
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
};

export default Sidebar;
