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
} from "@/components/ui/breadcrumb";

export function DynamicBreadcrumb() {
  const pathname = usePathname();
  
  // Splita o pathname em partes
  // Ex: "/map" -> ["map"]
  // Ex: "/users" -> ["users"]
  // Ex: "/reset-password" -> ["reset-password"]
  // Caso queira lidar com query params, pode ignorá-los: "/reset-password?token=..." continua "/reset-password"
  
  const pathOnly = pathname.split('?')[0]; // removendo query params
  // Se quiser lidar com partes, como "/users/edit", precisaria dividir por "/"
  // Ex: '/users/edit' -> ['', 'users', 'edit']
  // Nesse caso, assumindo rotas simples, não descritas no prompt.
  
  // Agora, se tiver hierarquia, percorra até o parent
  // Caso contrário, se forem rotas simples, basta exibir uma cadeia HOME > Página atual
  const currentRoute = ROUTE_DEFINITIONS[pathOnly || '/']; // Caso pathname seja '/', pathOnly é '', então setamos '/'
  
  if (!currentRoute) {
    // se não encontrou a rota, pode retornar um breadcrumb genérico
    return null;
  }
  
  // Se tiver parent, você pode ir subindo a hierarquia
  const breadcrumbItems: {path: string; label: string}[] = [];
  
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
