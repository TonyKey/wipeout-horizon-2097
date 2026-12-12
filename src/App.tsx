import React, { useEffect, useState } from 'react';
import { DimensionMode, SHIPS, ShipSpec, TEAM_LIVERIES, TeamLivery } from './data/gameData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HangarSection } from './components/HangarSection';
import { RouteSection } from './components/RouteSection';
import { BroadcastSection } from './components/BroadcastSection';
import { HardwareSection } from './components/HardwareSection';
import { AudioDeck } from './components/AudioDeck';
import { SpaceTunnelGame } from './components/SpaceTunnelGame';
import { raveAudio } from './audio/raveAudioEngine';

export function App() {
  const [dimension, setDimension] = useState<DimensionMode>('realspace');
  const [selectedShip, setSelectedShip] = useState<ShipSpec>(SHIPS[0]);
  const [selectedLivery, setSelectedLivery] = useState<TeamLivery>(TEAM_LIVERIES[0]);
  const [gameOpen, setGameOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-dimension', dimension);
  }, [dimension]);

  const handleToggleDimension = () => {
    raveAudio.playDimensionBreach();
    setDimension((prev) => {
      const next = prev === 'realspace' ? 'hellspace' : 'realspace';
      if (raveAudio.getState().isPlaying) {
        raveAudio.playTrack(next === 'hellspace' ? 2 : 0);
      }
      return next;
    });
  };

  const handleSelectShip = (ship: ShipSpec) => {
    setSelectedShip(ship);
    const matchingTeam = TEAM_LIVERIES.find((t) => t.id === ship.defaultTeamId);
    if (matchingTeam) setSelectedLivery(matchingTeam);
  };

  const handleLaunchGame = () => {
    setGameOpen(true);
    if (!raveAudio.getState().isPlaying) {
      raveAudio.playTrack(1); // Start Alpha Centauri Drive on game launch
    }
  };

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
      <Navbar
        dimension={dimension}
        onToggleDimension={handleToggleDimension}
        onLaunchGame={handleLaunchGame}
      />

      <main>
        <HeroSection
          dimension={dimension}
          onToggleDimension={handleToggleDimension}
          onLaunchGame={handleLaunchGame}
        />

        <HangarSection
          dimension={dimension}
          selectedShip={selectedShip}
          onSelectShip={handleSelectShip}
          selectedLivery={selectedLivery}
          onSelectLivery={setSelectedLivery}
          onLaunchGame={handleLaunchGame}
        />

        <RouteSection
          dimension={dimension}
          selectedShip={selectedShip}
          selectedLivery={selectedLivery}
          onLaunchGame={handleLaunchGame}
        />

        <BroadcastSection dimension={dimension} />

        <HardwareSection dimension={dimension} />
      </main>

      <AudioDeck />

      {gameOpen && (
        <SpaceTunnelGame
          selectedShip={selectedShip}
          selectedLivery={selectedLivery}
          onClose={() => setGameOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
