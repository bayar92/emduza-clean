'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from './admin/AdminPage';

const withAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  const AuthComponent = (props: P) => {
    const router = useRouter();
    const [verified, setVerified] = useState(false);

    useEffect(() => {
      fetch('/api/auth/me')
        .then((res) => {
          if (res.ok) {
            setVerified(true);
          } else {
            router.replace('/login');
          }
        })
        .catch(() => router.replace('/login'));
    }, [router]);

    if (!verified) {
      return <Spinner />;
    }

    return <WrappedComponent {...props} />;
  };

  AuthComponent.displayName = `withAuth(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return AuthComponent;
};

export default withAuth;
