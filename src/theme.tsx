import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#000',
    },
    secondary: {
      main: '#f90606df', 
    },
  },
  components: {
    MuiListItem: {
      styleOverrides: {
        root: {
          padding: '4px 16px',
        },
      },
    },
  },
});

export default theme;
