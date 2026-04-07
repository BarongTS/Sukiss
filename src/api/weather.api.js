import axios from "axios";
import dotenv from "dotenv"

const log = console.log
dotenv.config()
const apiWeather = process.env.OPENWEATHER_API_KEY

    export const WeatherApi = async (city) => {

        if(!apiWeather) {
            return {data: "failed to fetching data"}
        }
        const weather = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city},ID&appid=${apiWeather}&units=metric`)

        if(weather.status == 400) {
            return {data: "status code 400"}
        }

        return weather.data
    }
