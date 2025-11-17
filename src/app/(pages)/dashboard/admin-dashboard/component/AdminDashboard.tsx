"use client";
import {
  Avatar,
  Button,
  Caption,
  CollapsibleSidebar,
  Drawer,
  DrawerContent,
  Header,
  NavLink,
  ScrollArea,
  Select,
  Text,
} from "@hdfclife-insurance/one-x-ui";
import { Power, ShieldCheck } from "@phosphor-icons/react";
import clsx from "clsx";
import Head from "next/head";
import React, { useCallback, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

import ApprovalTable from "./ApprovalTable";
import { Policy } from "../../user-dashboard/component/PolicyTable";

// Custom hook for desktop detection
const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const checkDevice = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);

    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  return isClient ? isDesktop : false;
};

// User type for data structure
type User = {
  id: string;
  name: string;
  user_type: "user" | "admin";
  policies: Policy[];
};

interface AdminDashboardProps {
  adminId?: number;
  onLogout?: () => void;
}

export default function AdminDashboard({ adminId = 0, onLogout }: AdminDashboardProps) {
  const isDesktop = useIsDesktop();
  const [isClient, setIsClient] = useState(false);
  const [currentAdminName, setCurrentAdminName] = useState<string>("Administrator");

  const [open, setOpen] = useState({
    leftSection: false,
    rightSection: false,
  });

  // Admin data is now handled by JWT token and API calls

  useEffect(() => {
    setIsClient(true);
    
    // Get admin name from JWT token
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        // Try different username fields from Keycloak token
        const adminName = decoded.preferred_username || decoded.username || decoded.name || decoded.sub || "Administrator";
        setCurrentAdminName(adminName);
      } catch (error) {
        console.error("Error decoding token:", error);
        setCurrentAdminName("Administrator");
      }
    }
  }, []);

  const handlePressedChange = useCallback((pressed: boolean) => {
    setOpen((prev) => ({ ...prev, leftSection: pressed }));
  }, []);





  return (
    <div className="min-h-dvh flex flex-col bg-gray-50 [--left-sidebar-width:240px] [--right-sidebar-width:60px] [--gutter:24px] [--header-height:68px]">
      <Head>
        <title>Admin Dashboard - Claims Management</title>
      </Head>
      
      <Header
        fixed
        className="border-0 border-b border-solid border-indigo-200"
      >
        <Header.Hamburger
          pressed={open.leftSection}
          onPressedChange={handlePressedChange}
        />
        <Header.Logo
          src={" "}
          className="!w-[150px]"
        />
        <div className="flex items-center justify-end gap-3 w-full">
          <div className="text-right hidden lg:block">
            <Text size="sm" fontWeight="bold">
              {currentAdminName}
            </Text>
            <Caption className="italic">Administrator</Caption>
          </div>
          <Button
            variant="tertiary"
            color="gray"
            size="sm"
            startIcon={<Power />}
            onClick={() => {
              if (onLogout) {
                onLogout();
              } else {
                // Fallback if onLogout prop is not provided
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                window.location.replace("/");
              }
            }}
          >
            Logout
          </Button>
          <Avatar
            variant="outline"
            src="https://helixassets.apps-hdfclife.com/images/Childcare_2.png"
          />
        </div>
      </Header>

      <div className="lg:flex flex-1">
        {/* Left Sidebar Desktop */}
        <aside
          style={
            {
              "--left-sidebar-width": open.leftSection ? "240px" : "78px",
            } as React.CSSProperties
          }
          className="hidden lg:flex flex-col fixed transition-all duration-300 ease-in-out bottom-0 top-0 pt-[var(--header-height)] left-0 bg-white border-r border-indigo-200"
        >
          <div className="flex-1 p-3">
            <div className="space-y-1">
              <NavLink
                href="#"
                label={open.leftSection ? "Claims Approval" : ""}
                leftSection={<ShieldCheck />}
                active={true}
                onClick={() => {
                  console.log("claims approval clicked")
                }}
              />
            </div>
          </div>
        </aside>

        {/* Left Sidebar Mobile */}
        {isClient && !isDesktop && (
          <Drawer
            open={open.leftSection}
            onClose={() => setOpen((prev) => ({ ...prev, leftSection: false }))}
            direction="left"
          >
            <DrawerContent className="w-[250px] px-3">
              <ScrollArea className="flex-1 h-0">
                <div className="space-y-1">
                  <NavLink
                    href="#"
                    label="Claims Approval"
                    leftSection={<ShieldCheck />}
                    active={true}
                    onClick={() => {
                      console.log("claims approval clicked")
                      setOpen((prev) => ({ ...prev, leftSection: false }));
                    }}
                  />
                </div>
              </ScrollArea>
              <Button 
                variant="tertiary" 
                size="sm" 
                startIcon={<Power />}
                onClick={() => {
                  if (onLogout) {
                    onLogout();
                  } else {
                    // Fallback if onLogout prop is not provided
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh_token");
                    document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
                    document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
                    window.location.replace("/login");
                  }
                }}
              >
                Logout
              </Button>
            </DrawerContent>
          </Drawer>
        )}

        {/* Main Content */}
        <main
          style={
            {
              "--left-sidebar-width": open.leftSection ? "240px" : "78px",
            } as React.CSSProperties
          }
          className={clsx(
            "flex-1 px-4 lg:px-6 pb-[var(--gutter)] pt-[calc(var(--header-height)+var(--gutter))] lg:pl-[calc(var(--gutter)+var(--left-sidebar-width))] lg:pr-[calc(var(--right-sidebar-width)+var(--gutter))] duration-300 ease-in-out transition-[padding] overflow-x-hidden"
          )}
        >
          <div>
            <form className="space-y-1">
              <div className="grid lg:grid-cols-4 gap-4 items-end">
                <Select
                  label="View by"
                  items={["All Partners"]}
                  name="partner"
                  disabled
                />
                <Select
                  items={["All Jobs", "All Policies"]}
                  name="policies"
                  disabled
                />
                <Select items={["All policies"]} name="policies" disabled />
                <Button variant="tertiary" type="reset" disabled>
                  Reset
                </Button>
              </div>
            </form>

            <div className="mt-7 space-y-3">
              <Text
                fontWeight="semibold"
                size="xl"
                className="text-primary-blue"
              >
                Claims Approval Dashboard
              </Text>
              
              <ApprovalTable />
            </div>
          </div>
        </main>
      </div>

      {/* Right Sidebar */}
      <aside className="fixed hidden lg:flex px-1.5 py-4 top-[var(--header-height)] bottom-0 border-0 border-l border-indigo-200 right-0 bg-white w-[var(--right-sidebar-width)]"></aside>
    </div>
  );
}
