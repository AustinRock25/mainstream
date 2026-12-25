import MediaForm from "../modals/MediaForm";
import { Modal, Row, Col, ToggleButton, Stack, Accordion, Button } from "react-bootstrap";
import { useSelector } from "react-redux";
import { useEffect, useMemo, useRef, useState } from "react";
import { FastAverageColor } from "fast-average-color";
import api from "../../api";

const fac = new FastAverageColor();
const DEFAULT_THEME = { backgroundColor: "#212529", textColor: "#FFFFFF" };

function getContrastingTextColor(r, g, b) {
  const linearize = (c) => {
    const norm = c / 255;
    return norm <= 0.04045 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
  };

  const luminance = (0.2126 * linearize(r)) + (0.7152 * linearize(g)) + (0.0722 * linearize(b));

  return luminance > 0.1791 ? "#000000" : "#FFFFFF";
}

function MediaModal({ show, setShow, media, user }) {
  const { isAdmin, ratingScale } = useSelector((state) => state.auth);
  const [showMediaForm, setShowMediaForm] = useState(false);
  const [currentSeason, setCurrentSeason] = useState(0);
  const [scales, setScales] = useState([]);
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const posterRef = useRef(null);

  useEffect(() => {
    api.get("/auth/get")
      .then((response) => {
        setScales(response.data);
      })
      .catch((error) => 
        console.error("Failed to fetch rating scales", error)
    );
  }, []);

  const handleClose = () => {
    setShow(false);
  };

  const handleEditMediaClick = () => {
    setShowMediaForm(true);
  };

  const changeSeason = (season) => {
    setCurrentSeason(season);
  };

  const getNames = (people) => {
    if (!people || people.length === 0) 
      return [];

    return [...people].sort((a, b) => (a.ordering > b.ordering ? 1 : -1)).map((p, index, arr) => (
      <span key={p.person_id || p.id || index}>
        {p.death_date ? <i>{p.name}</i> : p.name}
        {index < arr.length - 1 ? ", " : ""}
      </span>
    ));
  };

  const combineDirectorsAndWriters = (mediaItem) => {
    const directors = mediaItem.directors || [];
    const writers = mediaItem.writers || [];

    if (directors.length === 0 || writers.length === 0) 
      return false;

    const directorIds = directors.map((d) => d.director_id).sort().join(",");
    const writerIds = writers.map((w) => w.writer_id).sort().join(",");

    return directorIds === writerIds;
  };

  const getYear = (mediaItem) => {
    if (mediaItem.type !== "show")
      return new Date(mediaItem.release_date).getUTCFullYear();
    else if (mediaItem.completed)
      return new Date(mediaItem.start_date).getUTCFullYear() === new Date(mediaItem.end_date).getUTCFullYear() ? new Date(mediaItem.start_date).getUTCFullYear() : new Date(mediaItem.start_date).getUTCFullYear() % 1000 > new Date(mediaItem.end_date).getUTCFullYear() % 1000 ? `${new Date(mediaItem.start_date).getUTCFullYear()}-${new Date(mediaItem.end_date).getUTCFullYear()}` : `${new Date(mediaItem.start_date).getUTCFullYear()}–${String(new Date(mediaItem.end_date).getUTCFullYear()).slice(-2)}`;
    else 
      return `${new Date(mediaItem.start_date).getUTCFullYear()}-`;
  };

  const getPoster = (mediaItem) => {
    const wordsList = String(mediaItem.title).replace(/&/g, "and").split(" ");
    const processedWords = [];
    const strictArticles = new Set(["The", "A", "An"]);

    wordsList.forEach((word) => {
      const wordCleaned = word.replace(/['’.]/g, "").replace(/[^a-zA-Z0-9½⅓àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿÆŒ]/g, "_");

      if (strictArticles.has(wordCleaned)) 
        return;

      processedWords.push(wordCleaned);
    });

    const finalTitleStr = processedWords.join("_");
    const cleanTitle = finalTitleStr.trim().toLowerCase().replace(/[^a-z0-9½⅓àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿæœ]/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "");

    return `${cleanTitle}`;
  };

  const sortedSeasons = useMemo(() => {
    if (media?.type !== "show" || !media.seasons) 
      return [];

    return [...media.seasons].sort((a, b) => (a.season > b.season ? 1 : -1));
  }, [media]);

  const posterSrc = useMemo(() => {
    if (!media) 
      return "";

    if (media.type !== "show")
      return `posters/${new Date(media.release_date).getUTCFullYear()}_${getPoster(media)}.jpg`;

    const firstRelease = sortedSeasons[0]?.episodes?.[0]?.release_date || media.start_date;
    const baseYear = new Date(firstRelease).getUTCFullYear();

    return `posters/${baseYear}_${getPoster(media)}/${currentSeason + 1}.jpg`;
  }, [media, sortedSeasons, currentSeason]);

  const extractPosterTheme = async () => {
    const imgEl = posterRef.current;

    if (!imgEl || !imgEl.complete || imgEl.naturalWidth === 0) 
      return;

    try {
      const color = await fac.getColorAsync(imgEl, {
        algorithm: "simple"
      });
      const [r, g, b] = color.value;

      setTheme({ backgroundColor: color.hex, textColor: getContrastingTextColor(r, g, b) });
    } 
    catch {
      setTheme(DEFAULT_THEME);
    }
  };

  useEffect(() => {
    if (!show) {
      setTheme(DEFAULT_THEME);
      return;
    }

    extractPosterTheme();
  }, [show, posterSrc]);

  const time = (runtime) => {
    let timeStr = "";

    if (!runtime) 
      return "";

    const centuries = Math.floor(runtime / 52560000);

    if (centuries > 0) 
      timeStr += `${centuries}c `;

    runtime %= 52560000;

    const years = Math.floor(runtime / 525600);

    if (years > 0) 
      timeStr += `${years}yr `;

    runtime %= 525600;

    const months = Math.floor(runtime / 43200);

    if (months > 0)
      timeStr += `${months}m `;

    runtime %= 43200;

    const weeks = Math.floor(runtime / 10080);

    if (weeks > 0)
      timeStr += `${weeks}wk `;

    runtime %= 10080;

    const days = Math.floor(runtime / 1440);

    if (days > 0)
      timeStr += `${days}d `;

    runtime %= 1440;

    const hours = Math.floor(runtime / 60);

    if (hours > 0)
      timeStr += `${hours}hr `;

    const minutes = runtime % 60;

    if (minutes > 0)
      timeStr += `${minutes}min`;

    return timeStr.trim();
  };

  const getGrade = (mediaItem) => {
    const rawGrade = mediaItem.type === "show" ? mediaItem.grade_tv : mediaItem.grade;
    return grade(rawGrade);
  };

  const getGradeSeason = (season) => {
    return grade(season.grade);
  };

  function grade(g) {
    const scaleId = user ? user.rating_scale : ratingScale;
    const activeScale = scales.find((s) => Number(s.id) === Number(scaleId));
    const scaleMin = user ? user.rating_scale_min : activeScale?.min;
    let scaleMax = user ? user.rating_scale_max : activeScale?.max;
    const scaleStep = user ? user.rating_scale_step : activeScale?.step;
    let newGrade = Math.round(Number.parseFloat((g / 100) * scaleMax) * (1 / scaleStep)) / (1 / scaleStep);

    if (newGrade < scaleMin) 
      newGrade = scaleMin;

    if (Number(scaleId) === 20) {
      if (Math.round(g) <= 19)
        return "F";
      else if (Math.round(g) <= 39) {
        newGrade = Math.round(((9/19)*(Math.round(g))) + (960/19));

        if (newGrade <= 62)
          return "D-";
        else if (newGrade <= 66)
          return "D";
        else
          return "D+";
      }
      else if (Math.round(g) <= 60) {
        newGrade = Math.round(((9/20)*(Math.round(g))) + 52);

        if (newGrade <= 72)
          return "C-";
        else if (newGrade <= 76)
          return "C";
        else
          return "C+";
      }
      else if (Math.round(g) <= 80) {
        newGrade = Math.round(((9/19)*(Math.round(g))) + (971/19));

        if (newGrade <= 82)
          return "B-";
        else if (newGrade <= 86)
          return "B";
        else
          return "B+";
      }
      else {
        newGrade = Math.round(((10/19)*(Math.round(g))) + (900/19));

        if (newGrade <= 92)
          return "A-";
        else if (newGrade <= 96)
          return "A";
        else
          return "A+";
      }
    } 
    else 
      return newGrade + `/${scaleMax}`;
  }

  const isLightBg = theme.textColor === "#000000";
  const mutedTextColor = isLightBg ? "rgba(0, 0, 0, 0.65)" : "rgba(255, 255, 255, 0.65)";
  const activeSeasonData = sortedSeasons[currentSeason];

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered contentClassName="border-0">
      <Modal.Header closeButton closeVariant={isLightBg ? "dark" : "white"} style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
        <Modal.Title className="w-100">
          <div className="d-flex align-items-center justify-content-between">
            <div className="flex-wrap" style={{ maxWidth: "50%" }}>
              <span>
                <i className="me-2">{media.title}</i>
                <span className="fw-light fs-5" style={{ color: mutedTextColor }}>{getYear(media)}</span>
              </span>
            </div>
            <div className="d-flex flex-column flex-md-row gap-xs-1 gap-md-4">
              <span className="fw-light fs-5" style={{ color: mutedTextColor }}>{media.rating === "Not Rated" ? "NR" : media.rating}</span>
              <span className="fw-light fs-5" style={{ color: mutedTextColor }}>{time(media.runtime || media.runtime_tv)}</span>
              {media.type === "movie" && (
                <span className="fw-bold fs-5" style={{ color: mutedTextColor }}>{getGrade(media)}</span>
              )}
              {media.type === "show" && (
                <span className="fw-bold fs-5" style={{ color: mutedTextColor }}>{getGrade(media)}</span>
              )}
            </div>
          </div>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
        {media.type === "show" && (
          <Row>
            <Col className="justify-content-center">
              <Stack direction="horizontal" gap={2} className="justify-content-center">
                {sortedSeasons.map((s, index) => (
                  <ToggleButton key={s.season ?? index} type="radio" variant="link" style={{ color: theme.textColor, fontWeight: index === currentSeason ? "bold" : "normal" }} onClick={() => changeSeason(index)}>{s.season}</ToggleButton>
                ))}
              </Stack>
            </Col>
          </Row>
        )}
        <Row>
          <Col xs={12} md={4} className="text-center mb-4 mb-md-0">
            <img ref={posterRef} src={posterSrc} alt={media.title} crossOrigin="anonymous" onLoad={extractPosterTheme} onError={() => setTheme(DEFAULT_THEME)} className="img-fluid rounded mb-3 shadow" style={{ maxHeight: "300px" }} />
            <Stack direction="horizontal" gap={3} className="justify-content-center align-items-center mb-4 mb-md-0">
              {media.type === "show" && activeSeasonData && media.runtime_tv !== activeSeasonData.runtime && (
                <p className="fw-bold fs-5 mb-0" style={{ color: theme.textColor }}>{time(activeSeasonData.runtime)}</p>
              )}
              {media.type === "show" && sortedSeasons.length > 1 && activeSeasonData && (
                <p className="fw-bold fs-5 mb-0" style={{ color: mutedTextColor }}>{getGradeSeason(activeSeasonData)}</p>
              )}
            </Stack>
          </Col>
          <Col xs={12} md={8}>
            <div className="mb-4">
              {combineDirectorsAndWriters(media) && (
                <div className="mb-2">
                  <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}>Written & Directed by</h6>
                  <p>{getNames(media.directors)}</p>
                </div>
              )}
              {!combineDirectorsAndWriters(media) && getNames(media.directors).length > 0 && (
                <div className="mb-2">
                  <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}>Directed by</h6>
                  <p>{getNames(media.directors)}</p>
                </div>
              )}
              {!combineDirectorsAndWriters(media) && getNames(media.writers).length > 0 && (
                <div className="mb-2">
                  <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}>Written by</h6>
                  <p>{getNames(media.writers)}</p>
                </div>
              )}
              {(getNames(media.cast_members).length > 0 || (!!activeSeasonData && getNames(activeSeasonData.cast_members).length > 0)) && (
                  <div className="mb-2">
                    <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}>Starring</h6>
                  <p>{getNames(media.cast_members || activeSeasonData?.cast_members)}</p>
                </div>
              )}
            </div>
          </Col>
        </Row>
        <hr className="my-3" />
        <Row>
          <Col xs={12} md={12}>
            {media.type === "show" && activeSeasonData?.episodes ? (
              <div className="mt-4">
                <h5 className="mb-3 border-bottom border-secondary pb-2">Episodes</h5>
                <Accordion flush>
                  {[...activeSeasonData.episodes].sort((a, b) => (a.episode > b.episode ? 1 : -1)).map((ep, index) => (
                    <Accordion.Item eventKey={index.toString()} key={index} className="border-0" style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
                      <Accordion.Header className="w-100 d-flex align-items-center position-relative">
                        <div style={{ maxWidth: "50%" }}>
                          <span className="fs-5 fw-bold">{ep.episode}. {ep.title}<small className="ms-2 small opacity-50">{new Date(ep.release_date).getUTCFullYear()}</small></span>
                        </div>
                        <span className="fs-5 fw-bold opacity-50 text-nowrap position-absolute" style={{ right: "3.5rem" }}>{time(ep.runtime)}</span>
                      </Accordion.Header>
                      <Accordion.Body style={{ backgroundColor: theme.backgroundColor, color: mutedTextColor }}>
                        <Row>
                          <Col xs={12} md={8}>
                            {combineDirectorsAndWriters(ep) && (
                              <div className="mb-2">
                                <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}>Written & Directed by</h6>
                                <p>{getNames(ep.directors)}</p>
                              </div>
                            )}
                            {!combineDirectorsAndWriters(ep) && getNames(ep.directors).length > 0 && (
                              <div className="mb-2">
                                <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}> Directed by</h6>
                                <p>{getNames(ep.directors)}</p>
                              </div>
                            )}
                            {!combineDirectorsAndWriters(ep) && getNames(ep.writers).length > 0 && (
                              <div className="mb-2">
                                <h6 className="text-uppercase small fw-bold" style={{ color: mutedTextColor }}>Written by</h6>
                                <p>{getNames(ep.writers)}</p>
                              </div>
                            )}
                          </Col>
                          <Col xs={12} md={4} className="text-center mb-1 mb-md-0">
                            <img src={`posters/${new Date(sortedSeasons[0]?.episodes?.[0]?.release_date || media.start_date).getUTCFullYear()}_${getPoster(media)}/${currentSeason + 1}x${ep.episode}.jpg`} alt={media.title} className="img-fluid rounded mb-1 shadow" />
                          </Col>
                        </Row>
                        <hr className="my-3" />
                        <p className="text-center">{ep.synopsis}</p>
                      </Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </div>
            ) 
              : 
            (
              <p className="text-center">{media.synopsis}</p>
            )}
          </Col>
        </Row>
        {isAdmin && (
          <div className="d-flex justify-content-end m-4" style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
            <Button variant={isLightBg ? "outline-dark" : "outline-light"} size="sm" onClick={handleEditMediaClick}>Edit</Button>
          </div>
        )}
      </Modal.Body>
      {!!user && (
        <MediaForm show={showMediaForm} setShow={setShowMediaForm} media={media} season={activeSeasonData?.season || 0} />
      )}
    </Modal>
  );
}

export default MediaModal;