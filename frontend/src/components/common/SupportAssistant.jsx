import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaExclamationTriangle, FaPaperPlane, FaRobot, FaTimes } from "react-icons/fa";
import toast from "react-hot-toast";
import { commonAPI } from "../../services/api";
import LocationPickerModal from "./LocationPickerModal";
import { reverseGeocode } from "../../utils/reverseGeocode";

const SupportAssistant = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);
  const [pickedLocation, setPickedLocation] = useState(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { text: "Hi! I am your campus assistant. Ask me anything.", sender: "bot" },
  ]);
  const [sosForm, setSosForm] = useState({
    alertType: "emergency",
    description: "",
    address: "",
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const query = input.trim();
    setMessages((prev) => [...prev, { text: query, sender: "user" }]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await commonAPI.chatbot({ query });
      setMessages((prev) => [...prev, { text: data.response || "No response", sender: "bot" }]);
    } catch (_error) {
      setMessages((prev) => [
        ...prev,
        { text: "I am unable to respond right now. Please try again.", sender: "bot" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const triggerSOS = async (e) => {
    e.preventDefault();
    if (sosLoading) return;
    setSosLoading(true);

    const send = async (latitude = 0, longitude = 0) => {
      await commonAPI.triggerSOS({
        latitude,
        longitude,
        alertType: sosForm.alertType,
        description: sosForm.description,
        address: sosForm.address,
      });
    };

    try {
      if (pickedLocation) {
        await send(pickedLocation.lat, pickedLocation.lng);
        toast.success("SOS alert sent successfully");
        setSosOpen(false);
        setSosForm({ alertType: "emergency", description: "", address: "" });
        setPickedLocation(null);
        setSosLoading(false);
        return;
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              await send(position.coords.latitude, position.coords.longitude);
              toast.success("SOS alert sent successfully");
              setSosOpen(false);
              setSosForm({ alertType: "emergency", description: "", address: "" });
              setPickedLocation(null);
            } catch (error) {
              toast.error(error.response?.data?.message || "Failed to send SOS");
            } finally {
              setSosLoading(false);
            }
          },
          async () => {
            try {
              await send();
              toast.success("SOS alert sent");
              setSosOpen(false);
            } catch (error) {
              toast.error(error.response?.data?.message || "Failed to send SOS");
            } finally {
              setSosLoading(false);
            }
          },
        );
        return;
      }

      await send();
      toast.success("SOS alert sent");
      setSosOpen(false);
      setSosLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send SOS");
      setSosLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
        <button
          onClick={() => setSosOpen(true)}
          className="w-14 h-14 rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700 flex items-center justify-center"
          title="Emergency SOS"
        >
          <FaExclamationTriangle className="text-xl" />
        </button>
        <button
          onClick={() => setChatOpen((prev) => !prev)}
          className="w-14 h-14 rounded-full bg-primary-600 text-white shadow-lg hover:bg-primary-700 flex items-center justify-center"
          title="Campus Assistant"
        >
          <FaRobot className="text-xl" />
        </button>
      </div>

      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-[22rem] max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-800 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="bg-primary-600 text-white p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaRobot />
                <h3 className="font-semibold">Campus Assistant</h3>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-1 rounded hover:bg-primary-500">
                <FaTimes />
              </button>
            </div>
            <div className="h-80 overflow-y-auto p-3 space-y-3">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${
                      message.sender === "user"
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
              {loading && <p className="text-xs text-gray-500">Thinking...</p>}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-3 border-t border-gray-200 dark:border-gray-700 flex gap-2">
              <input
                className="input-field flex-1"
                placeholder="Ask your question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button onClick={sendMessage} className="px-3 bg-primary-600 text-white rounded-lg">
                <FaPaperPlane />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sosOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSosOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold text-red-600 mb-4">Emergency SOS Alert</h2>
              <form className="space-y-3" onSubmit={triggerSOS}>
                <select
                  className="input-field"
                  value={sosForm.alertType}
                  onChange={(e) => setSosForm((prev) => ({ ...prev, alertType: e.target.value }))}
                >
                  <option value="emergency">Emergency</option>
                  <option value="medical">Medical</option>
                  <option value="harassment">Harassment</option>
                  <option value="other">Other</option>
                </select>
                <textarea
                  className="input-field"
                  rows={3}
                  placeholder="Description (optional)"
                  value={sosForm.description}
                  onChange={(e) => setSosForm((prev) => ({ ...prev, description: e.target.value }))}
                />
                <input
                  className="input-field cursor-pointer"
                  placeholder="Current location/address"
                  value={sosForm.address}
                  readOnly
                  onClick={() => setMapOpen(true)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <button type="submit" className="bg-red-600 text-white rounded-lg py-2" disabled={sosLoading}>
                    {sosLoading ? "Sending..." : "Send SOS"}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setSosOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <LocationPickerModal
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        initialPosition={pickedLocation}
        onSelect={(pos) => {
          setPickedLocation(pos);
          reverseGeocode(pos.lat, pos.lng)
            .then((address) => {
              setSosForm((prev) => ({
                ...prev,
                address: address || prev.address,
              }));
            })
            .catch(() => {});
          setMapOpen(false);
        }}
      />
    </>
  );
};

export default SupportAssistant;
