import {create} from "zustand";
type DashboardState={selectedId:string|null;setSelectedId:(id:string|null)=>void;};
export const useDashboardStore=create<DashboardState>(set=>({selectedId:null,setSelectedId:selectedId=>set({selectedId})}));
