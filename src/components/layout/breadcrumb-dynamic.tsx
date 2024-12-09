// src/components/layout/breadcrumb-dynamic.tsx
'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { ROUTE_DEFINITIONS } from '~/configs/routesDefinitions';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { RouteDefinition } from '~/interfaces/routes';
import { findRouteDefinition } from '~/misc/routes';

export function DynamicBreadcrumb() {
  const pathname = usePathname();

  const currentRoute = findRouteDefinition(pathname) || ROUTE_DEFINITIONS['/'];
  if (!currentRoute) {
    return null;
  }

  // Se tiver parent, você pode ir subindo a hierarquia
  const breadcrumbItems: { path: string; label: string }[] = [];

  let route: RouteDefinition | undefined = currentRoute;
  while (route) {
    breadcrumbItems.unshift({ path: route.path, label: route.label });
    if (route.parent) {
      route = ROUTE_DEFINITIONS[route.parent];
    } else {
      route = undefined;
    }
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbItems.map((item, idx) => {
          const isLast = idx === breadcrumbItems.length - 1;
          return (
            <React.Fragment key={item.path}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={item.path}>{item.label}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
