import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme';
import './terms.css';
import {
  Container,
  Typography,
  Box,
  List, ListItem, ListItemText, ListItemIcon, Grid2,Link
} from '@mui/material';

const TermsOfService = () => {

  const sections = [
    { label: 'Acceptance of Terms', ref: React.createRef<HTMLDivElement>() },
    { label: 'User Conduct and Acceptable Use', ref: React.createRef<HTMLDivElement>() },
    { label: 'Data Collection and Privacy', ref: React.createRef<HTMLDivElement>() },
    { label: 'Payment and Membership Plans', ref: React.createRef<HTMLDivElement>() },
    { label: 'User-Generated Content', ref: React.createRef<HTMLDivElement>() },
    { label: 'Health and Safety Disclaimer', ref: React.createRef<HTMLDivElement>() },
    { label: 'Account Security', ref: React.createRef<HTMLDivElement>() },
    { label: 'Updates and Changes to the Policy', ref: React.createRef<HTMLDivElement>() },
    { label: 'Contact Us', ref: React.createRef<HTMLDivElement>() },
  ];

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleScroll = (ref: React.RefObject<HTMLDivElement>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <div className='terms-container'>
        <Grid2 container spacing={0}>
        <Box className = 'headings-container'>
              <List sx={{ margin: 0, padding: 0 }}>
                {sections.map((item, index) => (
                  <ListItem
                    key={index}
                    onClick={() => {
                      setSelectedIndex(index); 
                      handleScroll(item.ref); 
                    }}
                    sx={{
                      marginBottom: '20px',
                      padding: '10px',
                      backgroundColor:
                        selectedIndex === index ? '#e0f7fa' : 'transparent', // Highlight selected item
                      borderRadius: '20px',
                      cursor: 'pointer',
                      transition: 'background-color 0.3s ease', // Smooth transition for background color
                      '&:hover': {
                        backgroundColor: '#f1f1f1', // Hover effect
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 30,
                        height: 30,
                        borderRadius: '50%',
                        backgroundColor:
                          selectedIndex === index ? '#00acc1' : '#e0f7fa',
                        color: selectedIndex === index ? '#fff' : '#00acc1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        marginRight: '12px',
                      }}
                    >
                      {index + 1}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        sx: {
                          fontSize: '16px',
                          fontWeight: selectedIndex === index ? 'bold' : 'normal',
                          color: selectedIndex === index ? '#00acc1' : '#757575',
                        },
                      }}
                    />
                  </ListItem>
                ))}
              </List>
        </Box>





          <Grid2 size={8}>


            <Container maxWidth="md" sx={{ overflowY: 'scroll', height: '99vh',padding:'30px 10px',scrollbarWidth: 'none','&::-webkit-scrollbar': {display: 'none',}, }} >
                  <Typography variant="h4" gutterBottom>
                    Terms of Service
                  </Typography>
                  <Typography variant="body1" sx={{ fontStyle: 'italic' , marginBottom:'25px'}}>
                    Last Updated: [06/11/2024] 
                  </Typography>
                  <Typography variant='body1'>
                  Welcome to <strong>Slam Fitness</strong>! By using our app, you agree to adhere to the following terms and conditions that govern your use of our app and its services. Please read this policy carefully to understand your rights and responsibilities.
                  </Typography>

                  <Box mt={3} id="section1" ref={sections[0].ref}>
                    <Typography variant="h6" gutterBottom>
                      1. Acceptance of Terms
                    </Typography>
                    <Typography variant='body1'>
                      By creating an account or otherwise accessing or using Slam Fitness, you agree to comply with and be bound by this User Policy, our Privacy Policy, and any additional terms and conditions we may provide for specific services. If you do not agree with these policies, please discontinue your use of the app.
                    </Typography>
                  </Box>

                  <Box mt={4} id="section2" ref={sections[1].ref}>
                    <Typography variant="h6" gutterBottom>
                      2. User Conduct and Acceptable Use
                    </Typography>
                    <Typography variant='body1'>
                      To maintain a positive environment, users agree to:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Provide accurate information when creating an account and updating personal details." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Respect other users and refrain from posting offensive, abusive, or inappropriate content on community forums or social feeds." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. Use the app responsibly and avoid unauthorized access, misuse of content, or interference with other users’ experience." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="4. Engage safely in exercises, programs, and challenges provided by the app, acknowledging personal responsibility for any physical activity." />
                      </ListItem>
                    </List>
                    <Typography variant='body1'>
                      <strong>Prohibited Activities:</strong> Users may not:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Use the app for unlawful purposes." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Share offensive, defamatory, or harassing content." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. Attempt to bypass security measures or access another user’s account without permission." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="4. Upload or distribute harmful files, including viruses or malware." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section3" ref={sections[2].ref}>
                    <Typography variant="h6" gutterBottom>
                      3. Data Collection and Privacy
                    </Typography>
                    <Typography variant='body1'>
                      <strong>Types of Information Collected:</strong> We collect certain personal information, including name, contact information, workout data, and app usage statistics. This data is collected to personalize your experience, improve our services, and enhance app functionality.
                    </Typography>
                    <Typography variant='body1'>
                      <strong>Usage of Information:</strong>
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Personal data is used to deliver a customized experience, including workout recommendations, progress tracking, and community features." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Data is anonymized and may be used for app improvements, performance metrics, and market analysis." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. We may share limited information with third-party partners for payment processing, analytics, or content delivery." />
                      </ListItem>
                    </List>
                    <Typography variant='body1'>
                      <strong>Data Security:</strong> Slam Fitness employs encryption, firewalls, and other security measures to protect your personal information. However, no method of transmission over the internet is 100% secure, and users acknowledge this risk.
                    </Typography>
                    <Typography variant="body1">
                      For full details on how we handle your data, please refer to our{' '}
                      <Link href="/privacy-policy" underline="hover" target="_blank" rel="noopener noreferrer" style={{color:'#000',fontWeight:'bold'}}>
                        Privacy Policy
                      </Link>.
                    </Typography>

                  </Box>

                  <Box mt={4} id="section4" ref={sections[3].ref}>
                    <Typography variant="h6" gutterBottom>
                      4. Payment and Membership Plans
                    </Typography>
                    <Typography variant='body1'>
                      If the app offers paid memberships, subscriptions, or in-app purchases:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Billing: Users are responsible for keeping payment information current and agree to automatic billing for recurring subscriptions." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Cancellations: Subscription terms, including cancellation and refund policies, are outlined during signup. Users may cancel via app settings before renewal dates to avoid charges." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. Refunds: Refunds are subject to specific conditions and are available only in certain circumstances." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section5" ref={sections[4].ref}>
                    <Typography variant="h6" gutterBottom>
                      5. User-Generated Content
                    </Typography>
                    <Typography variant='body1'>
                      The app allows users to post workout achievements, progress updates, and participate in community features:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. By posting content, you grant Slam Fitness a non-exclusive license to use, display, and modify that content within the app." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Users are responsible for the accuracy and appropriateness of their content." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. We reserve the right to moderate, remove, or restrict access to content that violates our policies." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section6" ref={sections[5].ref}>
                    <Typography variant="h6" gutterBottom>
                      6. Health and Safety Disclaimer
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Important: Consult a medical professional before starting any new fitness program. Slam Fitness provides workout plans and fitness guidance but is not a substitute for professional medical advice, diagnosis, or treatment." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Assumption of Risk: Users acknowledge that physical activity involves risks. By engaging in workouts or challenges on the app, you assume all associated risks." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section7" ref={sections[6].ref}>
                    <Typography variant="h6" gutterBottom>
                      7. Account Security
                    </Typography>
                    <Typography variant='body1'>
                      To keep your account secure:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Password Protection: Keep your login information confidential. Report any unauthorized access immediately." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Secure Devices: Log out of the app when finished, especially on shared devices." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. Account Recovery: Follow the app’s account recovery process if you lose access to your account." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section8" ref={sections[7].ref}>
                    <Typography variant="h6" gutterBottom>
                      8. Updates and Changes to the Policy
                    </Typography>
                    <Typography variant='body1'>
                      We may update this User Policy periodically. Significant changes will be communicated via app notifications or email. Continued use of the app following any changes implies your acceptance of the new policy terms.
                    </Typography>
                  </Box>

                  <Box mt={4} id="contactUs" ref={sections[8].ref}>
                    <Typography variant="h6" gutterBottom>
                      9. Contact Us
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      For questions, feedback, or concerns regarding this policy, please contact us at:
                    </Typography>
                    <Typography variant="body1">
                      <strong>Email:</strong> <a href="mailto:slamvadavalli@gmail.com" style={{  color:'black',textDecoration: 'none' }}>slamvadavalli@gmail.com</a>
                    </Typography>
                    <Typography variant="body1">
                      <strong>Address:</strong> 3rd Floor, Shree Dakshas Atulaniya Apartmants, Maruthamalai Rd, Vadavalli, Coimbatore - 641 041
                    </Typography>
                    <Typography variant="body1">
                      <strong>Phone:</strong> <a href="tel:+8110000882" style={{ color:'black', textDecoration: 'none' }}>8110000882</a>
                    </Typography>
                  </Box>

                </Container>
          </Grid2>
        </Grid2>
      </div>
    </ThemeProvider>
  );
};

export default TermsOfService;

