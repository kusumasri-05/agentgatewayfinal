import { AuthProvider } from './useAuthContext';
import { WorkspaceProvider } from './useWorkspaceContext';
import { CookiesProvider } from 'react-cookie';

import React from 'react';

const AppProvidersWrapper: React.FC<React.PropsWithChildren<{}>> = ({
  children
}) => {
  return <CookiesProvider defaultSetOptions={{
    path: '/'
  }}>
      <AuthProvider>
          <WorkspaceProvider>
            {children}
          </WorkspaceProvider>
      </AuthProvider>
    </CookiesProvider>;
};

export default AppProvidersWrapper;