import Image from "next/image";
import Header from "./layouts/header";
import Hero from "./homepage/hero";
import HotelList from "./homepage/hotellist";
import HolidayPackages from "./homepage/packages";
import Footer from "./layouts/footer";
import FlightListPage from "./homepage/FlightListPage";

export default function Home() {
  return (
   <>
  
   <Hero/>
   <HotelList/>
   <HolidayPackages/>
   </>
  );
}
