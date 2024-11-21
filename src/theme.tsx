// theme.ts
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#000',  // Set your primary color here
    },
    secondary: {
      main: '#4caf50',  // Set your secondary color here
    },
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        root: {
          color: 'black',
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          padding: '2px 16px',
        },
      },
    },
    
  },
});

export default theme;
