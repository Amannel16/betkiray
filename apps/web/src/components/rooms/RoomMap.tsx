import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Link } from "react-router-dom";

// Fix default marker icon paths for bundlers
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export interface MapPoint {
  id: string;
  title: string;
  price?: number;
  latitude: number;
  longitude: number;
  linkTo?: string;
}

interface RoomMapProps {
  points: MapPoint[];
  height?: string;
  zoom?: number;
}

// Addis Ababa fallback centre
const FALLBACK: [number, number] = [9.0192, 38.7525];

const RoomMap = ({ points, height = "400px", zoom = 12 }: RoomMapProps) => {
  const center: [number, number] = points.length
    ? [points[0].latitude, points[0].longitude]
    : FALLBACK;

  return (
    <div className="rounded-xl overflow-hidden border border-border" style={{ height }}>
      <MapContainer
        center={center}
        zoom={points.length === 1 ? 15 : zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((p) => (
          <Marker key={p.id} position={[p.latitude, p.longitude]} icon={icon}>
            <Popup>
              <div className="space-y-1">
                <div className="font-semibold">{p.title}</div>
                {p.price !== undefined && (
                  <div>{p.price.toLocaleString()} Birr / month</div>
                )}
                {p.linkTo && (
                  <Link to={p.linkTo} className="text-primary underline">
                    View details
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default RoomMap;
