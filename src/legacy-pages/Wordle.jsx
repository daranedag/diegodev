import PropTypes from 'prop-types';
import GamePage from '../components/Games/GamePage';
import WordleGame from '../components/Games/WordleGame';

const Wordle = ({ isDark, toggleTheme }) => (
    <GamePage isDark={isDark} toggleTheme={toggleTheme} namespace="wordle">
        <WordleGame />
    </GamePage>
);

Wordle.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired };
export default Wordle;
