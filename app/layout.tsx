import "./globals.css";
export const metadata={title:"BA Quiz - Around the team 🌍"};
export default function Layout({children}:{children:React.ReactNode}){
 return(<html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
 <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@600;700;800&display=swap"/></head><body>{children}</body></html>)}
