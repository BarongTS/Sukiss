import axios from "axios";
import dotenv from "dotenv"

const log = console.log
dotenv.config()
const apiWeather = process.env.OPENWEATHER_API_KEY

    export const WeatherApi = async (city) => {
        try {
            log("status not authorize" + city)
        }catch (error) {
            if(error) log(error)
        }
    }
