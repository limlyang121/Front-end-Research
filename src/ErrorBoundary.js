import React from 'react';
import { Button, Center, Stack, Text, Title } from '@mantine/core';

function logErrorToMyService(error, errorInfo) {
  // Send the error and errorInfo to a logging service
  // Example: MyLoggingService.log(error, errorInfo);
  console.error(error, errorInfo);
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    logErrorToMyService(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Center mih="100vh" p="md">
          <Stack align="center" gap="sm">
            <Title order={2}>Something went wrong</Title>
            <Text c="dimmed">Please try again later.</Text>
            <Button onClick={() => window.location.assign('/home')}>Go home</Button>
          </Stack>
        </Center>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
