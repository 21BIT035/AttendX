import {createContext,useContext,useEffect,useState} from 'react'
import {ConfigProvider,theme} from 'antd'
const Context=createContext(null)
export function ThemeProvider({children}){const [mode,setMode]=useState(()=>localStorage.getItem('attendx_theme')||'light');useEffect(()=>{localStorage.setItem('attendx_theme',mode);document.documentElement.dataset.theme=mode},[mode]);return <Context.Provider value={{mode,setMode}}><ConfigProvider theme={{algorithm:mode==='dark'?theme.darkAlgorithm:theme.defaultAlgorithm,token:{colorPrimary:'#3b6bef',borderRadius:12,fontFamily:'Inter, system-ui, sans-serif'}}}>{children}</ConfigProvider></Context.Provider>}
export const useTheme=()=>useContext(Context)
