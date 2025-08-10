import React, { useState, useEffect, useCallback } from "react";
import { createAvatar } from "@dicebear/core";
import * as collection from "@dicebear/collection";
import "./AvatarCustomizer.css";

import {
  Avatar,
  Button,
  IconButton,
  Stack,
  Slider,
  FormGroup,
  FormControlLabel,
  Switch,
  TextField,
  Typography,
  Collapse,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandMore";

const styles = Object.keys(collection).reduce((acc, key) => {
  acc[key] = collection[key];
  return acc;
}, {});

const AvatarCustomizer = ({ onClose, onSave }) => {
  const [seed, setSeed] = useState("custom-avatar");
  const [style, setStyle] = useState("adventurer");
  const [options, setOptions] = useState({});
  const [traits, setTraits] = useState({});
  const [size, setSize] = useState(180);
  const [avatarUri, setAvatarUri] = useState("");
  const [expandedTraits, setExpandedTraits] = useState({});
  const [showStyleSelector, setShowStyleSelector] = useState(false);
  const [stylePreviews, setStylePreviews] = useState({});
  const [seedPreviews, setSeedPreviews] = useState([]);

  // Generate previews for all styles
  useEffect(() => {
    const generateAllPreviews = async () => {
      const previews = {};
      for (const styleName of Object.keys(styles)) {
        try {
          const avatar = createAvatar(styles[styleName], { seed: "preview" });
          const uri = await avatar.toDataUri();
          previews[styleName] = uri;
        } catch (error) {
          console.error(`Failed to generate preview for style: ${styleName}`, error);
          previews[styleName] = "";
        }
      }
      setStylePreviews(previews);
    };
    generateAllPreviews();
  }, []);

  // Get traits and generate seed previews
  useEffect(() => {
    const schema = styles[style]?.schema?.properties || {};
    const extractedTraits = {};
    for (const key in schema) {
      const traitSchema = schema[key];
      if (key === "seed" || key === "size") continue;

      if (traitSchema.type === "string" && Array.isArray(traitSchema.enum)) {
        extractedTraits[key] = {
          type: "enum",
          values: traitSchema.enum,
        };
      } else if (
        traitSchema.format === "color" ||
        (traitSchema.type === "string" && traitSchema.pattern?.includes("#"))
      ) {
        extractedTraits[key] = { type: "color" };
      } else if (traitSchema.type === "boolean") {
        extractedTraits[key] = { type: "boolean" };
      } else if (traitSchema.type === "number") {
        extractedTraits[key] = {
          type: "number",
          min: traitSchema.minimum,
          max: traitSchema.maximum,
        };
      }
    }
    setTraits(extractedTraits);
    setOptions({});
    setExpandedTraits({});

    const generateSeedPreviews = async () => {
      const seeds = ["dicebear", "milo", "emma", "sally", "luna", "max", "custom", "test"];
      const previews = await Promise.all(
        seeds.map(async (s) => {
          const avatar = createAvatar(styles[style], { seed: s });
          const uri = await avatar.toDataUri();
          return { seed: s, uri };
        })
      );
      setSeedPreviews(previews);
    };
    generateSeedPreviews();
  }, [style]);

  const generateAvatar = useCallback(async () => {
    const avatar = createAvatar(styles[style], {
      seed,
      ...options,
      size,
    });
    const uri = await avatar.toDataUri();
    setAvatarUri(uri);
  }, [seed, style, options, size]);

  useEffect(() => {
    generateAvatar();
  }, [generateAvatar]);

  const handleOptionChange = (trait, value) => {
    setOptions((prev) => {
      const newOptions = { ...prev };
      if (value === "null" || value === null) {
        delete newOptions[trait];
      } else {
        newOptions[trait] = value;
      }
      return newOptions;
    });
  };

  const handleRandomize = () => {
    setSeed(Math.random().toString(36).substring(2));
    setOptions({});
  };

  const handleSave = () => {
    if (avatarUri) onSave(avatarUri);
  };

  const handleTraitToggle = (trait) => {
    setExpandedTraits((prev) => ({
      ...prev,
      [trait]: !prev[trait],
    }));
  };

  const OptionGroup = ({ trait, traitSchema }) => {
    const { type, values, min, max } = traitSchema;
    const traitValue = options[trait];
    const isExpanded = expandedTraits[trait] || false;

    const renderOptions = () => {
      switch (type) {
        case "enum":
          return (
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              <Button
                variant={traitValue === undefined ? "contained" : "outlined"}
                onClick={() => handleOptionChange(trait, "null")}
              >
                None
              </Button>
              {values.map((val) => (
                <Button
                  key={val}
                  variant={traitValue === val ? "contained" : "outlined"}
                  onClick={() => handleOptionChange(trait, val)}
                >
                  {val}
                </Button>
              ))}
            </Stack>
          );
        case "color":
          const defaultColors = [
            "#5d5dff",
            "#ffc107",
            "#00d2d3",
            "#ff6b6b",
            "#0779e4",
            "#e5e5e5",
            "#333333",
            "#ffffff",
          ];
          return (
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              <div
                className={`color-swatch transparent ${!traitValue ? "active" : ""}`}
                onClick={() => handleOptionChange(trait, "null")}
              />
              {defaultColors.map((color) => (
                <div
                  key={color}
                  className={`color-swatch ${traitValue === color ? "active" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => handleOptionChange(trait, color)}
                />
              ))}
              <TextField
                type="color"
                value={traitValue || "#000000"}
                onChange={(e) => handleOptionChange(trait, e.target.value)}
                sx={{ width: 48, height: 48 }}
                InputProps={{
                  disableUnderline: true,
                  sx: {
                    "& .MuiInputBase-input": {
                      padding: 0,
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      border: "none",
                      overflow: "hidden",
                    },
                  },
                }}
                variant="standard"
              />
            </Stack>
          );
        case "boolean":
          return (
            <FormGroup>
              <FormControlLabel
                control={
                  <Switch
                    checked={!!traitValue}
                    onChange={(e) => handleOptionChange(trait, e.target.checked)}
                  />
                }
                label=""
              />
            </FormGroup>
          );
        case "number":
          return (
            <Slider
              value={traitValue || min}
              onChange={(e, newValue) => handleOptionChange(trait, newValue)}
              min={min}
              max={max}
              valueLabelDisplay="auto"
              step={1}
            />
          );
        default:
          return null;
      }
    };

    return (
      <div className="option-group">
        <div className="option-header" onClick={() => handleTraitToggle(trait)}>
          <label>{trait}</label>
          {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        <Collapse in={isExpanded}>{renderOptions()}</Collapse>
      </div>
    );
  };

  return (
    <div className="avatar-customizer-overlay">
      <div className="avatar-customizer-container">
        <div className="avatar-customizer-header">
          <h3>Customize Your Avatar</h3>
          <IconButton onClick={onClose} className="close-button">
            <CloseIcon />
          </IconButton>
        </div>

        <div className="avatar-customizer-body">
          <div className="avatar-preview-section">
            <Avatar src={avatarUri} sx={{ width: size, height: size }} />
            <div className="preview-actions">
              <Button variant="outlined" onClick={handleRandomize}>
                Randomize
              </Button>
              <Button variant="contained" onClick={handleSave}>
                Save Avatar
              </Button>
            </div>
            <div className="seed-input-group">
              <TextField
                label="Seed"
                variant="outlined"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                fullWidth
              />
            </div>
          </div>

          <div className="customization-options">
            {/* Style Selector */}
            <div className="option-group">
              <label>Style</label>
              <div className="style-selector-container">
                <div className="selected-style" onClick={() => setShowStyleSelector(!showStyleSelector)}>
                  <span className="style-name">{style}</span>
                  {showStyleSelector ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </div>
                <Collapse in={showStyleSelector} className="style-list-collapse">
                  <div className="style-list-grid">
                    {Object.keys(styles).map((styleName) => (
                      <div
                        key={styleName}
                        className={`style-item ${style === styleName ? "active" : ""}`}
                        onClick={() => {
                          setStyle(styleName);
                          setShowStyleSelector(false);
                        }}
                      >
                        <Avatar src={stylePreviews[styleName]} sx={{ width: 60, height: 60 }} />
                        <Typography variant="caption">{styleName}</Typography>
                      </div>
                    ))}
                  </div>
                </Collapse>
              </div>
            </div>

            {/* Seed Previews */}
            <div className="option-group">
              <label>Seeds</label>
              <div className="seeds-list-grid">
                {seedPreviews.map((preview) => (
                  <div
                    key={preview.seed}
                    className={`seed-item ${seed === preview.seed ? "active" : ""}`}
                    onClick={() => setSeed(preview.seed)}
                  >
                    <Avatar src={preview.uri} sx={{ width: 60, height: 60 }} />
                    <Typography variant="caption">{preview.seed}</Typography>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Traits */}
            {Object.entries(traits).map(([trait, traitSchema]) => (
              <OptionGroup key={trait} trait={trait} traitSchema={traitSchema} />
            ))}

            {/* Size Slider */}
            <div className="option-group">
              <label>Size</label>
              <Slider
                value={size}
                onChange={(e, newSize) => setSize(newSize)}
                min={50}
                max={300}
                valueLabelDisplay="auto"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvatarCustomizer;
