import React, { useState } from "react";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getFunctions, httpsCallable } from "firebase/functions";
import { v4 as uuidv4 } from "uuid";

const UploadBabyCard: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    setLoading(true);

    try {
      const file = e.target.files[0];

      const storage = getStorage();
      const storageRef = ref(storage, `babyCards/${uuidv4()}.jpg`);

      // Upload image
      await uploadBytes(storageRef, file);

      // Get URL
      const downloadURL = await getDownloadURL(storageRef);

      // Call Cloud Function
      const functions = getFunctions();
      const processBabyCard = httpsCallable(functions, "processBabyCard");

      const result: any = await processBabyCard({
        imageUrl: downloadURL,
      });

      console.log("Generated JSON:", result.data.records);

      alert("Baby card processed successfully!");
    } catch (error) {
      console.error(error);
      alert("Error processing baby card");
    }

    setLoading(false);
  };

  return (
    <div>
      <h2>Upload Baby Card</h2>
      <input type="file" accept="image/*" onChange={handleUpload} />
      {loading && <p>Processing...</p>}
    </div>
  );
};

export default UploadBabyCard;