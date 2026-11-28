import api from "../../api";
import { Card, Col } from "react-bootstrap";
import MediaModal from "./MediaModal";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

function MediaCard ({media}) {
  const { user } = useSelector(state => state.auth);
  const [seasonCount, setSeasonCount] = useState(0);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [anniversary, setAnniversary] = useState("");
  const [years, setYears] = useState("");

  useEffect(() => {
    let age = new Date().getUTCFullYear() - new Date(media.release_date || media.start_date).getUTCFullYear();

    if (new Date().getUTCMonth() - new Date(media.release_date || media.start_date).getUTCMonth() < 0 || (new Date().getUTCMonth() - new Date(media.release_date || media.start_date).getUTCMonth() === 0 && new Date().getUTCDate() < new Date(media.release_date || media.start_date).getUTCDate()))
      age--;

    if (age == 100) {
      setAnniversary("obisidian");
      setYears("100th");
    }
    else if (age == 90) {
      setAnniversary("granite");
      setYears("90th");
    }
    else if (age == 80) {
      setAnniversary("oak");
      setYears("80th");
    }
    else if (age == 75) {
      setAnniversary("diamond");
      setYears("75th");
    }
    else if (age == 70) {
      setAnniversary("platinum");
      setYears("70th");
    }
    else if (age == 65) {
      setAnniversary("sapphire");
      setYears("65th");
    }
    else if (age == 60) {
      setAnniversary("diamond");
      setYears("60th");
    }
    else if (age == 55) {
      setAnniversary("emerald");
      setYears("55th");
    }
    else if (age == 50) {
      setAnniversary("golden");
      setYears("50th");
    }
    else if (age == 45) {
      setAnniversary("sapphire");
      setYears("45th");
    }
    else if (age == 40) {
      setAnniversary("ruby");
      setYears("40th");
    }
    else if (age == 35) {
      setAnniversary("coral");
      setYears("35th");
    }
    else if (age == 30) {
      setAnniversary("pearl");
      setYears("30th");
    }
    else if (age == 25) {
      setAnniversary("silver");
      setYears("25th");
    }
    else if (age == 20) {
      setAnniversary("china-porcelain-emerald");
      setYears("20th");
    }
    else if (age == 19) {
      setAnniversary("jade");
      setYears("19th");
    }
    else if (age == 18) {
      setAnniversary("quartz");
      setYears("18th");
    }
    else if (age == 17) {
      setAnniversary("orchid");
      setYears("17th");
    }
    else if (age == 16) {
      setAnniversary("sapphire");
      setYears("16th");
    }
    else if (age == 15) {
      setAnniversary("crystal");
      setYears("15th");
    }
    else if (age == 14) {
      setAnniversary("ivory");
      setYears("14th");
    }
    else if (age == 13) {
      setAnniversary("lace");
      setYears("13th");
    }
    else if (age == 12) {
      setAnniversary("silk");
      setYears("12th");
    }
    else if (age == 11) {
      setAnniversary("steel");
      setYears("11th");
    }
    else if (age == 10) {
      setAnniversary("tin-aluminum");
      setYears("10th");
    }
    else if (age == 9) {
      setAnniversary("copper");
      setYears("9th");
    }
    else if (age == 8) {
      setAnniversary("bronze");
      setYears("8th");
    }
    else if (age == 7) {
      setAnniversary("wool");
      setYears("7th");
    }
    else if (age == 6) {
      setAnniversary("iron");
      setYears("6th");
    }
    else if (age == 5) {
      setAnniversary("wood");
      setYears("5th");
    }
    else if (age == 4) {
      setAnniversary("linen");
      setYears("4th");
    }
    else if (age == 3) {
      setAnniversary("leather");
      setYears("3rd");
    }
    else if (age == 2) {
      setAnniversary("cotton");
      setYears("2nd");
    }
    else if (age == 1) {
      setAnniversary("paper");
      setYears("1st");
    }
    else {
      setAnniversary("");
      setYears("");
    }

    if (media.type !== "show")
      return;

    const fetchAndFindMaxSeason = async () => {
      try {
        const response = await api.get("/media/seasons", { params: { id: media.id } });
        let currentSearchSeason = response.data[0].count;
        let found = true;

        while (found) {
          const testPath = `posters/${new Date(media.start_date).getUTCFullYear()}_${getPoster(media)}/${currentSearchSeason}.jpg`;
          const checkResponse = await fetch(testPath, { method: "HEAD" });

          if (checkResponse.ok)
            currentSearchSeason++;
          else
            found = false;
        }

        setSeasonCount(currentSearchSeason - 1);
      } 
      catch (error) {
        console.error("Error calculating maximum seasons and years:", error);
      }
    };

    fetchAndFindMaxSeason();

  }, [media.id, media.type, media.start_date, media.release_date, media.poster]);

  const handleOpenModal = () => {
    setShowMediaModal(true);
  }

  const getPoster = (media) => {
    const wordsList = String(media.title).replace(/&/g, "and").split(" ");
    const processedWords = [];
    const strictArticles = new Set(["The", "A", "An"]);
    
    wordsList.forEach(word => {
      const wordCleaned = word.replace(/['’.]/g, "").replace(/[^a-zA-Z0-9½⅓àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿÆŒ]/g, "_");
      
      if (strictArticles.has(wordCleaned))
        return;
      
      processedWords.push(wordCleaned);
    });
    
    let finalTitleStr = processedWords.join("_");
    let cleanTitle = finalTitleStr.trim().toLowerCase().replace(/[^a-z0-9½⅓àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿæœ]/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "");
    
    return `${cleanTitle}`;
  }

  return (
    <Col>
      <Card className={anniversary ? `border-${anniversary}` : ""}>
        {years && (
          <span className="anniversary-label">{years}</span>
        )}
        <Card.Img 
          variant="top" 
          src={media.type !== "show" ? `posters/${new Date(media.release_date).getUTCFullYear()}_${getPoster(media)}.jpg` : `posters/${new Date(media.start_date).getUTCFullYear()}_${getPoster(media)}/${seasonCount}.jpg`}
          className="rounded"
          onClick={handleOpenModal}
          fluid
        />
      </Card>
      <MediaModal show={showMediaModal} setShow={setShowMediaModal} media={media} user={user} />
    </Col>
  );
}
  
export default MediaCard;