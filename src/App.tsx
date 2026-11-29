import MapView from "./components/MapView";
import { places } from "./data/places";

function App() {
  return <MapView places={places} />;
}

export default App;
