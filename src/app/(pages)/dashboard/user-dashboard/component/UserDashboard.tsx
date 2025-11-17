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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@hdfclife-insurance/one-x-ui";
import { Power, ShieldCheck } from "@phosphor-icons/react";
import clsx from "clsx";
import Head from "next/head";
import React, { useCallback, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

import { policyAPI, claimsAPI, dataTransforms } from "../../services/apiService";
import PolicyTable, { Policy, PolicyWithUser } from "./PolicyTable";
import PolicyHistoryTable from "./PolicyHistoryTable";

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

interface UserDashboardProps {
  userId?: number;
  onLogout?: () => void;
}

export default function UserDashboard({ userId = 0, onLogout }: UserDashboardProps) {
  const isDesktop = useIsDesktop();
  const [isClient, setIsClient] = useState(false);
  const [currentUserName, setCurrentUserName] = useState<string>("User");
  const [policiesData, setPoliciesData] = useState<PolicyWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState({
    leftSection: false,
    rightSection: false,
  });

  const [currentView, setCurrentView] = useState("claims");

  // Fetch policies data from API
  const fetchPoliciesData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const apiData = await policyAPI.getUserPolicies();
      const transformedData = dataTransforms.transformPolicyData(apiData);
      
      // Add user name to each policy record
      const policiesWithUser: PolicyWithUser[] = transformedData.map((policy: Policy) => ({
        ...policy,
        user_name: currentUserName,
      }));
      
      setPoliciesData(policiesWithUser);
    } catch (err) {
      console.error("Error fetching policies:", err);
      setError(err instanceof Error ? err.message : "Failed to load policies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsClient(true);
    
    // Get username from JWT token
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        // Try different username fields from Keycloak token
        const username = decoded.preferred_username || decoded.username || decoded.name || decoded.sub || "User";
        setCurrentUserName(username);
      } catch (error) {
        console.error("Error decoding token:", error);
        setCurrentUserName("User");
      }
    }
  }, []);

  // Fetch policies when component mounts or when currentUserName changes
  useEffect(() => {
    if (isClient && currentUserName !== "User") {
      fetchPoliciesData();
    }
  }, [isClient, currentUserName]);

  const handlePressedChange = useCallback((pressed: boolean) => {
    setOpen((prev) => ({ ...prev, leftSection: pressed }));
  }, []);





  return (
    <div className="min-h-dvh flex flex-col bg-gray-50 [--left-sidebar-width:240px] [--right-sidebar-width:60px] [--gutter:24px] [--header-height:68px]">
      <Head>
        <title>User Dashboard - Claims Management</title>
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
              {currentUserName}
            </Text>
            <Caption className="italic">User</Caption>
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
                label={open.leftSection ? "Claims" : ""}
                leftSection={<ShieldCheck />}
                active={currentView === "claims"}
                onClick={() => {
                  console.log("claims clicked")
                  setCurrentView("claims");
                }}
              />
              <NavLink
                href="#"
                label={open.leftSection ? "Claims History" : ""}
                leftSection={<ShieldCheck />}
                active={currentView === "history"}
                onClick={() => {
                  console.log("claims history clicked")
                  setCurrentView("history");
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
                    label="Claims"
                    leftSection={<ShieldCheck />}
                    onClick={() => {
                      setCurrentView("claims");
                      setOpen((prev) => ({ ...prev, leftSection: false }));
                    }}
                  />
                  <NavLink
                    href="#"
                    label="Claims History"
                    leftSection={<ShieldCheck />}
                    onClick={() => {
                      setCurrentView("history");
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
                {currentView === "claims" ? "Policy Claims" : "Claims History"}
              </Text>
              
              {currentView === "claims" ? (
                <Tabs size="sm" defaultValue="nb" variant="underline">
                  <ScrollArea>
                    <TabsList>
                      <TabsTrigger value="nb">All</TabsTrigger>
                      <TabsTrigger value="pending" disabled>Pending</TabsTrigger>
                      <TabsTrigger value="issued" disabled>Issued</TabsTrigger>
                      <TabsTrigger value="rejected" disabled>Rejected</TabsTrigger>
                    </TabsList>
                  </ScrollArea>

                  <TabsContent value="nb">
                    {loading ? (
                      <div className="flex justify-center items-center p-8">
                        <Text>Loading policies...</Text>
                      </div>
                    ) : error ? (
                      <div className="flex flex-col justify-center items-center p-8 text-red-600">
                        <Text>Error: {error}</Text>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="mt-2"
                          onClick={fetchPoliciesData}
                        >
                          Retry
                        </Button>
                      </div>
                    ) : (
                      <PolicyTable data={policiesData} onDataRefresh={fetchPoliciesData} />
                    )}
                  </TabsContent>
                </Tabs>
              ) : (
                <PolicyHistoryTable />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Right Sidebar */}
      <aside className="fixed hidden lg:flex px-1.5 py-4 top-[var(--header-height)] bottom-0 border-0 border-l border-indigo-200 right-0 bg-white w-[var(--right-sidebar-width)]"></aside>
    </div>
  );
}
