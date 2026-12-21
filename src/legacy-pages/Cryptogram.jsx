import PropTypes from 'prop-types';
import GamePage from '../components/Games/GamePage';
import CryptogramGame from '../components/Games/CryptogramGame';

const Cryptogram = ({ isDark, toggleTheme }) => (
    <GamePage isDark={isDark} toggleTheme={toggleTheme} namespace="cryptogram">
        <CryptogramGame />
    </GamePage>
);

Cryptogram.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired };
export default Cryptogram;
