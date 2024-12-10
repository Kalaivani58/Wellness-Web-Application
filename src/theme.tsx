import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#000',
    },
    secondary: {
      main: '#4caf50', 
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
