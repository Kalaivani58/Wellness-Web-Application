import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme';
import './terms.css';
import {
  Container,
  Typography,
  Box,
  List, ListItem, ListItemText, ListItemIcon, Grid2,
} from '@mui/material';

const PrivacyPolicy = () => {

  const sections = [
    { label: 'Information We Collect', ref: React.createRef<HTMLDivElement>() },
    { label: 'How We Use Your Information', ref: React.createRef<HTMLDivElement>() },
    { label: 'Information Sharing and Disclosure', ref: React.createRef<HTMLDivElement>() },
    { label: 'Data Security and Storage', ref: React.createRef<HTMLDivElement>() },
    { label: 'User Rights and Choices', ref: React.createRef<HTMLDivElement>() },
    { label: 'Children’s Privacy', ref: React.createRef<HTMLDivElement>() },
    { label: 'International Data Transfers', ref: React.createRef<HTMLDivElement>() },
    { label: 'Changes to This Privacy Policy', ref: React.createRef<HTMLDivElement>() },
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
                    Privacy Policy
                  </Typography>
                  <Typography variant="body1" sx={{ fontStyle: 'italic' , marginBottom:'25px'}}>
                    Last Updated: [06/11/2024] 
                  </Typography>
                  <Typography variant='body1'>
                    Welcome to <strong>Slam Fitness</strong>! Your privacy is of utmost importance to us. This Privacy Policy outlines how we collect, use, disclose, and safeguard your information when you use our app. Please read this policy carefully to understand our views and practices regarding your personal data and how we will treat it.                  
                  </Typography>


                  <Box mt={3} id="section1" ref={sections[0].ref}>
                    <Typography variant="h6" gutterBottom>
                      1. Information We Collect
                    </Typography>
                    <Typography variant='body1'>
                        We collect certain information to provide you with a personalized and improved experience. This information may include:
                        <List>
                            <ListItem>
                                <ListItemText primary="1. Personal Information: Name, email address, date of birth, gender, contact details, and fitness goals provided during registration." />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="2. Health and Activity Data: Data related to your workouts, nutrition, sleep patterns, and other fitness activities. This includes metrics like steps, distance, calories burned, and duration of exercise." />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="3. Device and Usage Information: Information about your device (e.g., IP address, device model, operating system) and app usage patterns." />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="4. Location Data: Geolocation data to suggest nearby fitness centers or relevant activities, only if permitted by you." />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="5. Payment Information: For those opting into subscriptions or in-app purchases, we collect billing details through secure third-party payment processors." />
                            </ListItem>
                        </List>
                    </Typography>
                  </Box>

                  <Box mt={4} id="section2" ref={sections[1].ref}>
                    <Typography variant="h6" gutterBottom>
                      2. How We Use Your Information
                    </Typography>
                    <Typography variant='body1'>
                        Your data helps us provide, improve, and personalize our services:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Personalized Fitness Recommendations: Using health and activity data, we recommend workouts, track progress, and provide goal-based insights." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Customer Support: To help with any questions, resolve issues, and enhance user satisfaction." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. App Enhancements: Device and usage information is used to improve app performance, troubleshoot issues, and inform product development." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="4. Marketing and Notifications: With your consent, we send updates, fitness tips, offers, or notifications related to app activities and promotions. You can adjust notification preferences anytime." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="5. Analytics and Research: Aggregated and anonymized data helps us analyze user trends, improve our services, and conduct research on user fitness goals and outcomes." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section3" ref={sections[2].ref}>
                    <Typography variant="h6" gutterBottom>
                      3. Information Sharing and Disclosure
                    </Typography>
                    <Typography variant='body1'>
                        We may share your data in the following ways:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. With Service Providers: We engage trusted third parties for app hosting, analytics, marketing, and payment processing. These partners adhere to strict privacy standards." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. For Legal Requirements: We may disclose your information if legally required to do so or to protect the rights, safety, and property of [Slam Fitness] and our users." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. With Consent: If we use your information in ways not covered by this policy, we will ask for your explicit consent." />
                      </ListItem>
                    </List>
                  </Box>

                  <Box mt={4} id="section4" ref={sections[3].ref}>
                    <Typography variant="h6" gutterBottom>
                      4. Data Security and Storage
                    </Typography>
                    <Typography variant='body1'>
                        We prioritize the security of your information and implement industry-standard measures:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Encryption: We use encryption protocols to secure sensitive information, especially during data transmission and storage." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Access Control: Only authorized personnel have access to your data, and they follow strict confidentiality obligations." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. Data Retention: We retain your information as long as necessary to fulfill the purposes outlined in this policy. When data is no longer needed, we delete or anonymize it following legal and regulatory guidelines." />
                      </ListItem>
                    </List>
                    <Typography variant='body1'>
                        Despite our efforts, no security measure is entirely foolproof. Please use the app responsibly and notify us if you suspect unauthorized access to your account.
                    </Typography>
                  </Box>

                  <Box mt={4} id="section5" ref={sections[4].ref}>
                    <Typography variant="h6" gutterBottom>
                      5. User Rights and Choices
                    </Typography>
                    <Typography variant='body1'>
                        You have the following rights concerning your personal information:
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemText primary="1. Access: You may request access to the data we hold about you." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="2. Correction: You can update or correct personal information directly through the app." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="3. Deletion: You have the right to request that we delete your information, subject to legal limitations." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="4. Data Portability: You may request a copy of your data in a structured, machine-readable format." />
                      </ListItem>
                      <ListItem>
                        <ListItemText primary="5. Withdraw Consent: You may withdraw consent for data processing or marketing messages. Note that some app functionality may be limited without certain data." />
                      </ListItem>
                    </List>
                    <Typography variant="body1">
                        To exercise these rights, please contact us at <a href="mailto:slamvadavalli@gmail.com" style={{  color:'black',textDecoration: 'underline' }}>slamvadavalli@gmail.com</a>
                    </Typography>
                  </Box>

                  <Box mt={4} id="section6" ref={sections[5].ref}>
                    <Typography variant="h6" gutterBottom>
                      6. Children’s Privacy 
                    </Typography>
                    <Typography variant='body1'>
                        Our app is intended for users aged 13 and above. We do not knowingly collect data from children under 13. If we become aware that we have inadvertently gathered data from a child under 13, we will take steps to delete such information promptly.  
                    </Typography>
                  </Box>

                  <Box mt={4} id="section7" ref={sections[6].ref}>
                    <Typography variant="h6" gutterBottom>
                      7. International Data Transfers
                    </Typography>
                    <Typography variant='body1'>
                        Your information may be transferred to and processed in countries other than where you reside. When we transfer your data internationally, we ensure it receives adequate protection in compliance with applicable data protection laws.
                    </Typography>
                  </Box>

                  <Box mt={4} id="section8" ref={sections[7].ref}>
                    <Typography variant="h6" gutterBottom>
                      8. Changes to This Privacy Policy
                    </Typography>
                    <Typography variant='body1'>
                        We may update this policy from time to time to reflect changes in our practices, technology, legal requirements, and other factors. Significant updates will be communicated via app notifications or email. Please review this policy periodically.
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

export default PrivacyPolicy;

